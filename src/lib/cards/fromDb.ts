import type { Transaction } from "@prisma/client";
import type { NormalizedTx } from "../parse/types";

/** Cast Prisma Transaction rows back into NormalizedTx for the engine. */
export function toNormalizedTx(rows: Transaction[]): NormalizedTx[] {
  return rows.map((r) => ({
    date: r.date,
    description: r.description,
    statementAs: r.statementAs,
    merchantNorm: r.merchantNorm,
    amount: Number(r.amount),
    amexCategory: r.amexCategory,
    reference: r.reference,
    rawExtended: r.rawExtended,
    isCredit: r.isCredit,
    isLikelyDuplicate: r.isLikelyDuplicate,
    tags: r.tags,
    pointsFromFile: null,
  }));
}
