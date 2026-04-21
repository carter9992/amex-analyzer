// ============================================================================
// EDIT HERE: Merchant-normalization rules used by parser output and benefit
// rules. Tweak these if Amex changes export formatting. Keep rules cheap and
// regex-based — this runs per transaction.
// ============================================================================

import { ColumnMap, NormalizedTx, RawRow } from "./types";

const WHITESPACE_RUN = /\s{2,}/g;
const APPLE_PAY_PREFIX = /^APLPAY\s+/i;
const TRAILING_STATE = /\s+[A-Z]{2}\s*$/; // " ... GA"
const CURRENCY_CHARS = /[$,]/g;

export function normalizeMerchant(raw: string): string {
  let s = (raw || "").toUpperCase().replace(/\s+/g, " ").trim();
  s = s.replace(APPLE_PAY_PREFIX, "");
  s = s.replace(WHITESPACE_RUN, " ");
  s = s.replace(TRAILING_STATE, "");
  return s.trim();
}

function parseDateCell(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = String(v).trim();
  // MM/DD/YYYY or M/D/YY
  const m1 = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(s);
  if (m1) {
    let [_, mm, dd, yy] = m1;
    let y = parseInt(yy, 10);
    if (y < 100) y += y < 70 ? 2000 : 1900;
    const d = new Date(Date.UTC(y, parseInt(mm, 10) - 1, parseInt(dd, 10)));
    return isNaN(d.getTime()) ? null : d;
  }
  // YYYY-MM-DD
  const m2 = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m2) {
    const d = new Date(
      Date.UTC(parseInt(m2[1], 10), parseInt(m2[2], 10) - 1, parseInt(m2[3], 10)),
    );
    return isNaN(d.getTime()) ? null : d;
  }
  const t = Date.parse(s);
  return isNaN(t) ? null : new Date(t);
}

function parseAmountCell(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).replace(CURRENCY_CHARS, "").trim();
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function parseIntCell(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = parseInt(String(v).replace(/[,\s]/g, ""), 10);
  return isNaN(n) ? null : n;
}

function get(row: RawRow, key: string | undefined): unknown {
  if (!key) return null;
  return row[key];
}

export type NormalizeResult = {
  txs: NormalizedTx[];
  skipped: { reason: string; row: RawRow }[];
};

/**
 * Convert raw sheet rows into NormalizedTx records.
 * Also tags duplicates and refund pairs.
 */
export function normalizeRows(
  rows: RawRow[],
  columnMap: ColumnMap,
): NormalizeResult {
  const txs: NormalizedTx[] = [];
  const skipped: { reason: string; row: RawRow }[] = [];

  for (const row of rows) {
    const date = parseDateCell(get(row, columnMap.date));
    const description = String(get(row, columnMap.description) ?? "").trim();
    const amount = parseAmountCell(get(row, columnMap.amount));
    if (!date) {
      skipped.push({ reason: "unparseable date", row });
      continue;
    }
    if (!description) {
      skipped.push({ reason: "empty description", row });
      continue;
    }
    if (amount === null) {
      skipped.push({ reason: "unparseable amount", row });
      continue;
    }

    const statementAs = str(get(row, columnMap.statementAs));
    const amexCategory = str(get(row, columnMap.category));
    const reference = str(get(row, columnMap.reference));
    const rawExtended = str(get(row, columnMap.extendedDetails));
    const pointsFromFile = parseIntCell(get(row, columnMap.points));

    const merchantBase = statementAs || description;
    const merchantNorm = normalizeMerchant(merchantBase);

    txs.push({
      date,
      description,
      statementAs,
      merchantNorm,
      amount,
      amexCategory,
      reference,
      rawExtended,
      isCredit: amount < 0,
      isLikelyDuplicate: false,
      tags: [],
      pointsFromFile,
    });
  }

  // --- duplicate detection: same (date, merchantNorm, amount)
  const seen = new Map<string, number>();
  for (const [i, t] of txs.entries()) {
    const k = `${t.date.toISOString().slice(0, 10)}|${t.merchantNorm}|${t.amount.toFixed(2)}`;
    if (seen.has(k)) {
      txs[i] = {
        ...t,
        isLikelyDuplicate: true,
        tags: [...t.tags, "duplicate_candidate"],
      };
    } else {
      seen.set(k, i);
    }
  }

  // --- refund pairing: credit within 30 days at same merchant for same |amount|
  const byMerchant = new Map<string, number[]>();
  txs.forEach((t, i) => {
    const arr = byMerchant.get(t.merchantNorm) ?? [];
    arr.push(i);
    byMerchant.set(t.merchantNorm, arr);
  });
  for (const [, idxs] of byMerchant) {
    if (idxs.length < 2) continue;
    for (const i of idxs) {
      const ti = txs[i];
      if (!ti.isCredit) continue;
      for (const j of idxs) {
        if (i === j) continue;
        const tj = txs[j];
        if (tj.isCredit) continue;
        if (Math.abs(Math.abs(ti.amount) - tj.amount) > 0.005) continue;
        const days = Math.abs(
          (ti.date.getTime() - tj.date.getTime()) / 86400_000,
        );
        if (days > 30) continue;
        if (!ti.tags.includes("refund_pair"))
          txs[i] = { ...ti, tags: [...ti.tags, "refund_pair"] };
        if (!tj.tags.includes("refund_pair"))
          txs[j] = { ...tj, tags: [...tj.tags, "refund_pair"] };
        break;
      }
    }
  }

  return { txs, skipped };
}

function str(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s.length ? s : null;
}
