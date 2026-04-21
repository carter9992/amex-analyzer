import { NormalizedTx } from "../parse/types";
import { POINTS_CONFIG } from "./rules";
import { PointsPerTx } from "./types";

export function pointsForTx(tx: NormalizedTx): PointsPerTx {
  if (tx.isCredit) return { pointsEarned: 0, multiplier: 0 };
  if (POINTS_CONFIG.honorExistingPointsColumn && tx.pointsFromFile !== null) {
    return { pointsEarned: tx.pointsFromFile, multiplier: 0 };
  }
  if (tx.amexCategory) {
    for (const rx of POINTS_CONFIG.excludeCategories) {
      if (rx.test(tx.amexCategory))
        return { pointsEarned: 0, multiplier: 0, note: "Excluded category" };
    }
    for (const rule of POINTS_CONFIG.categoryMultipliers) {
      if (rule.match.test(tx.amexCategory)) {
        const pts = Math.round(tx.amount * rule.multiplier);
        return { pointsEarned: pts, multiplier: rule.multiplier, note: rule.note };
      }
    }
  }
  const pts = Math.round(tx.amount * POINTS_CONFIG.base);
  return { pointsEarned: pts, multiplier: POINTS_CONFIG.base };
}

export function totalPoints(txs: NormalizedTx[]): number {
  let total = 0;
  for (const t of txs) total += pointsForTx(t).pointsEarned;
  return total;
}
