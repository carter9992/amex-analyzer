import * as XLSX from "xlsx";
import {
  ColumnMap,
  ColumnKey,
  ParsePreview,
  RawRow,
  REQUIRED_COLUMNS,
} from "./types";

const SHEET_PREF_ORDER = [
  "transaction details",
  "transactions",
  "activity",
  "account activity",
];

const HEADER_SYNONYMS: Record<ColumnKey, string[]> = {
  date: ["date", "trans date", "transaction date", "posted", "post date"],
  description: ["description", "details", "merchant", "merchant name"],
  amount: ["amount", "amount (usd)", "amount $", "charge", "debit"],
  extendedDetails: ["extended details", "memo", "note", "notes"],
  statementAs: [
    "appears on your statement as",
    "statement as",
    "statement description",
    "appears on statement",
  ],
  address: ["address", "street", "merchant address"],
  cityState: ["city/state", "city / state", "city state", "city"],
  zip: ["zip code", "zip", "postal code"],
  country: ["country"],
  reference: ["reference", "ref", "ref no", "reference number"],
  category: ["category", "type", "transaction category"],
  points: ["points", "points earned", "mr points", "rewards points"],
};

function norm(s: unknown): string {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function pickSheet(wb: XLSX.WorkBook): string {
  const names = wb.SheetNames;
  for (const pref of SHEET_PREF_ORDER) {
    const hit = names.find((n) => norm(n) === pref);
    if (hit) return hit;
  }
  // Prefer the larger sheet if multiple — summary tabs are usually tiny.
  let best = names[0];
  let bestCells = -1;
  for (const n of names) {
    const ws = wb.Sheets[n];
    const ref = ws["!ref"];
    if (!ref) continue;
    const range = XLSX.utils.decode_range(ref);
    const cells = (range.e.r - range.s.r + 1) * (range.e.c - range.s.c + 1);
    if (cells > bestCells) {
      bestCells = cells;
      best = n;
    }
  }
  return best;
}

function matchColumn(header: string): ColumnKey | null {
  const h = norm(header);
  if (!h) return null;
  for (const [k, syns] of Object.entries(HEADER_SYNONYMS) as [
    ColumnKey,
    string[],
  ][]) {
    if (syns.includes(h)) return k;
  }
  // Fuzzy-ish contains fallback for slight variations.
  for (const [k, syns] of Object.entries(HEADER_SYNONYMS) as [
    ColumnKey,
    string[],
  ][]) {
    if (syns.some((s) => h.includes(s))) return k;
  }
  return null;
}

/** Find the first row whose cells include date + description + amount signals. */
function detectHeaderRow(rows: unknown[][]): number | null {
  const maxScan = Math.min(rows.length, 40); // real files have headers within the first ~10 rows
  for (let i = 0; i < maxScan; i++) {
    const row = rows[i];
    if (!row) continue;
    const present = new Set<ColumnKey>();
    for (const cell of row) {
      const k = matchColumn(String(cell ?? ""));
      if (k) present.add(k);
    }
    if (REQUIRED_COLUMNS.every((c) => present.has(c))) return i;
  }
  return null;
}

/**
 * Parse an .xlsx/.xls buffer and return a preview + column map.
 * On success: headerRowIndex is set, columnMap maps ColumnKey → header string.
 * On failure to find a header row: headerRowIndex is null; caller shows manual remap UI.
 */
export function parseWorkbook(
  buffer: Buffer,
  overrideColumnMap?: ColumnMap,
): ParsePreview {
  const warnings: string[] = [];
  let wb: XLSX.WorkBook;
  try {
    wb = XLSX.read(buffer, { type: "buffer", cellDates: false });
  } catch (e) {
    return {
      ok: false,
      sheetName: null,
      availableSheets: [],
      headerRowIndex: null,
      headers: [],
      rowCount: 0,
      sampleRows: [],
      columnMap: {},
      missingRequired: REQUIRED_COLUMNS.slice(),
      warnings: [`Could not read file: ${(e as Error).message}`],
    };
  }

  const sheetName = pickSheet(wb);
  const ws = wb.Sheets[sheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    blankrows: false,
    raw: false,
    defval: null,
  }) as unknown[][];

  const headerIdx = detectHeaderRow(rows);
  if (headerIdx === null) {
    return {
      ok: false,
      sheetName,
      availableSheets: wb.SheetNames,
      headerRowIndex: null,
      headers: [],
      rowCount: 0,
      sampleRows: [],
      columnMap: {},
      missingRequired: REQUIRED_COLUMNS.slice(),
      warnings: [
        "Couldn't auto-detect a transaction header row. Use the manual column mapper to tell us which columns are which.",
      ],
    };
  }

  const headers = (rows[headerIdx] ?? []).map((h) => String(h ?? "").trim());
  const dataRows = rows.slice(headerIdx + 1).filter((r) =>
    r.some((c) => c !== null && c !== undefined && String(c).trim() !== ""),
  );

  // Build ColumnMap: auto-detected, then apply any override.
  const columnMap: ColumnMap = {};
  headers.forEach((h) => {
    const k = matchColumn(h);
    if (k && !columnMap[k]) columnMap[k] = h;
  });
  if (overrideColumnMap) Object.assign(columnMap, overrideColumnMap);

  const missingRequired: ColumnKey[] = REQUIRED_COLUMNS.filter(
    (c) => !columnMap[c],
  );
  if (missingRequired.length) {
    warnings.push(
      `Missing required column(s): ${missingRequired.join(", ")}. Use manual remap.`,
    );
  }

  // Build objects keyed by header.
  const sampleRows: RawRow[] = dataRows.slice(0, 10).map((r) => {
    const obj: RawRow = {};
    headers.forEach((h, i) => (obj[h] = r[i] ?? null));
    return obj;
  });

  return {
    ok: missingRequired.length === 0,
    sheetName,
    availableSheets: wb.SheetNames,
    headerRowIndex: headerIdx,
    headers,
    rowCount: dataRows.length,
    sampleRows,
    columnMap,
    missingRequired,
    warnings,
  };
}

/** Extract all data rows as objects (keyed by header). */
export function extractAllRows(
  buffer: Buffer,
  sheetName?: string,
): { headers: string[]; rows: RawRow[] } {
  const wb = XLSX.read(buffer, { type: "buffer", cellDates: false });
  const name = sheetName ?? pickSheet(wb);
  const ws = wb.Sheets[name];
  const grid: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    blankrows: false,
    raw: false,
    defval: null,
  }) as unknown[][];
  const headerIdx = detectHeaderRow(grid);
  if (headerIdx === null) return { headers: [], rows: [] };
  const headers = (grid[headerIdx] ?? []).map((h) => String(h ?? "").trim());
  const rows: RawRow[] = grid
    .slice(headerIdx + 1)
    .filter((r) =>
      r.some((c) => c !== null && c !== undefined && String(c).trim() !== ""),
    )
    .map((r) => {
      const obj: RawRow = {};
      headers.forEach((h, i) => (obj[h] = r[i] ?? null));
      return obj;
    });
  return { headers, rows };
}
