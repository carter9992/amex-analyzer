import * as XLSX from "xlsx";
import { parseWorkbook } from "./workbook";
import { ColumnMap, ParsePreview, RawRow, REQUIRED_COLUMNS } from "./types";

/**
 * Unified entry point: given a buffer + extension, returns an analysis-ready
 * result (full data rows + preview) using the same header-detection path as
 * the upload preview.
 */
export function parseFile(
  buf: Buffer,
  ext: string,
  overrideColumnMap?: ColumnMap,
): { preview: ParsePreview; rows: RawRow[] } {
  const lower = ext.toLowerCase();
  let xlsxBuf: Buffer;

  if (lower === ".csv") {
    // xlsx.read supports CSV via string input; we convert to an xlsx buffer
    // so we share exactly one read path.
    const text = buf.toString("utf-8");
    const wb = XLSX.read(text, { type: "string" });
    xlsxBuf = Buffer.from(
      XLSX.write(wb, { type: "buffer", bookType: "xlsx" }),
    );
  } else {
    xlsxBuf = buf;
  }

  const preview = parseWorkbook(xlsxBuf, overrideColumnMap);

  if (preview.headerRowIndex === null || !preview.sheetName)
    return { preview, rows: [] };

  // Re-read the workbook to extract full data rows in header-keyed form.
  const wb = XLSX.read(xlsxBuf, { type: "buffer", cellDates: false });
  const ws = wb.Sheets[preview.sheetName];
  const grid: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    blankrows: false,
    raw: false,
    defval: null,
  }) as unknown[][];
  const headers = (grid[preview.headerRowIndex] ?? []).map((h) =>
    String(h ?? "").trim(),
  );
  const rows: RawRow[] = grid
    .slice(preview.headerRowIndex + 1)
    .filter((r) =>
      r.some(
        (c) => c !== null && c !== undefined && String(c).trim() !== "",
      ),
    )
    .map((r) => {
      const obj: RawRow = {};
      headers.forEach((h, i) => (obj[h] = r[i] ?? null));
      return obj;
    });

  return { preview, rows };
}

export { REQUIRED_COLUMNS };
