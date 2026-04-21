import { NormalizedTx } from "../parse/types";
import { categorizeTx } from "../categories/map";
import { Category, CategoryBreakdown, EMPTY_BREAKDOWN } from "../categories/types";

/**
 * Observable signals derived from transactions used to estimate how much of
 * each card's benefits the user would actually capture.
 * Conservative by design — never overstate.
 */
export type BehaviorSignals = {
  rangeStart: Date;
  rangeEnd: Date;
  monthsCovered: number;
  categorySpend: CategoryBreakdown;
  totalSpend: number;
  uberMonthsHit: number; // unique months with rideshare + Uber Eats
  streamingMonthsHit: number;
  gasMonthsHit: number;
  flightsCount: number;
  flightsSpend: number;
  hotelsSpend: number;
  hasAnyTravel: boolean;
  diningRatio: number; // share of total spend
  groceriesRatio: number;
};

export function computeSignals(txs: NormalizedTx[]): BehaviorSignals {
  if (txs.length === 0) {
    return {
      rangeStart: new Date(),
      rangeEnd: new Date(),
      monthsCovered: 0,
      categorySpend: { ...EMPTY_BREAKDOWN },
      totalSpend: 0,
      uberMonthsHit: 0,
      streamingMonthsHit: 0,
      gasMonthsHit: 0,
      flightsCount: 0,
      flightsSpend: 0,
      hotelsSpend: 0,
      hasAnyTravel: false,
      diningRatio: 0,
      groceriesRatio: 0,
    };
  }

  const breakdown: CategoryBreakdown = { ...EMPTY_BREAKDOWN };
  const monthsByCat: Record<string, Set<string>> = {};
  let flightsCount = 0;
  let total = 0;

  for (const t of txs) {
    if (t.isCredit) continue;
    if (t.tags.includes("refund_pair")) continue;
    const cat = categorizeTx(t);
    breakdown[cat] += t.amount;
    total += t.amount;
    const ym = `${t.date.getUTCFullYear()}-${t.date.getUTCMonth() + 1}`;
    if (!monthsByCat[cat]) monthsByCat[cat] = new Set();
    monthsByCat[cat].add(ym);
    if (cat === "flights") flightsCount += 1;
  }

  const dates = txs.map((t) => t.date.getTime());
  const rangeStart = new Date(Math.min(...dates));
  const rangeEnd = new Date(Math.max(...dates));
  const monthsCovered = Math.max(
    1,
    Math.round(
      ((rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24 * 30)),
    ),
  );

  return {
    rangeStart,
    rangeEnd,
    monthsCovered,
    categorySpend: breakdown,
    totalSpend: total,
    uberMonthsHit: monthsByCat["rideshare"]?.size ?? 0,
    streamingMonthsHit: monthsByCat["streaming"]?.size ?? 0,
    gasMonthsHit: monthsByCat["gas"]?.size ?? 0,
    flightsCount,
    flightsSpend: breakdown.flights,
    hotelsSpend: breakdown.hotels,
    hasAnyTravel:
      breakdown.flights + breakdown.hotels + breakdown.travel_other > 0,
    diningRatio: total > 0 ? breakdown.dining / total : 0,
    groceriesRatio: total > 0 ? breakdown.groceries / total : 0,
  };
}

/** Helper for benefit-likelihood estimators. */
export function fractionMonthsUsed(monthsUsed: number, monthsCovered: number) {
  if (monthsCovered <= 0) return 0;
  return Math.min(1, monthsUsed / monthsCovered);
}

export function logisticFromDollars(
  spend: number,
  halfwayAt: number,
  cap = 1,
): number {
  // Smooth 0..cap curve that hits 0.5 at halfwayAt.
  if (halfwayAt <= 0) return cap;
  const ratio = spend / halfwayAt;
  return cap * (ratio / (1 + ratio));
}

// Re-export to satisfy downstream callers that import the Category set.
export type { Category };
