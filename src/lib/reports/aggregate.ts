import type { AnalysisReport, BenefitMatch, Transaction } from "@prisma/client";
import { getPlan } from "../benefits/plans";
import { computeValuation } from "../valuation/engine";

type FullReport = AnalysisReport & {
  transactions: Transaction[];
  benefitMatches: BenefitMatch[];
};

export type BenefitRollup = {
  benefitId: string;
  benefitName: string;
  cadence: string;
  periods: number;
  periodsUsed: number;
  captured: number;
  maxValue: number; // annual cap based on plan config
  missed: number;
  confidence: "high" | "medium" | "low";
  lowConfidenceCount: number;
};

/** Collapse per-period BenefitMatch rows into per-benefit rollups + misses. */
export function rollupBenefits(
  report: FullReport,
  valuationProfile?: {
    cashOutCpp: number;
    travelCpp: number;
    transferCpp: number;
  },
) {
  const plan = getPlan(report.planId);
  const matches = report.benefitMatches;

  // Group by benefitId
  const byId = new Map<string, BenefitMatch[]>();
  for (const m of matches) {
    const arr = byId.get(m.benefitId) ?? [];
    arr.push(m);
    byId.set(m.benefitId, arr);
  }

  const captured: BenefitRollup[] = [];
  const missed: BenefitRollup[] = [];
  const needsReview: (BenefitRollup & { matches: BenefitMatch[] })[] = [];

  for (const rule of plan.rules) {
    if (!rule.enabled) continue;
    const arr = byId.get(rule.id) ?? [];
    const periods = arr.length;
    let capturedSum = 0;
    let periodsUsed = 0;
    let lowConfidenceCount = 0;
    const confidencesRanked: Record<string, number> = { high: 3, medium: 2, low: 1 };
    let bestConfidence: "high" | "medium" | "low" = "low";
    for (const m of arr) {
      const amt = Number(m.matchedAmount);
      if (m.status === "rejected") continue;
      if (amt > 0) {
        capturedSum += amt;
        periodsUsed += 1;
      }
      if (m.confidence === "low" && amt > 0) lowConfidenceCount += 1;
      if (
        confidencesRanked[m.confidence] > confidencesRanked[bestConfidence]
      )
        bestConfidence = m.confidence as "high" | "medium" | "low";
    }

    const annualMax = rule.maxValue;
    const rollup: BenefitRollup = {
      benefitId: rule.id,
      benefitName: rule.name,
      cadence: rule.cadence,
      periods,
      periodsUsed,
      captured: round2(capturedSum),
      maxValue: annualMax,
      missed: round2(Math.max(annualMax - capturedSum, 0)),
      confidence: bestConfidence,
      lowConfidenceCount,
    };

    if (capturedSum > 0) captured.push(rollup);
    else missed.push(rollup);

    // Any low-confidence period matches go to Needs Review
    const lowMatches = arr.filter(
      (m) => m.confidence === "low" && Number(m.matchedAmount) > 0 && m.status === "auto",
    );
    if (lowMatches.length) {
      needsReview.push({ ...rollup, matches: lowMatches });
    }
  }

  captured.sort((a, b) => b.captured - a.captured);
  missed.sort((a, b) => b.missed - a.missed);

  const totalCaptured = captured.reduce((a, b) => a + b.captured, 0);
  const totalMax = plan.rules
    .filter((r) => r.enabled)
    .reduce((a, b) => a + b.maxValue, 0);

  const valuation = computeValuation(report.estPoints, valuationProfile);

  // Monthly spend aggregate
  const monthly = new Map<string, { spend: number; credits: number; count: number }>();
  for (const t of report.transactions) {
    const key = `${t.date.getUTCFullYear()}-${String(
      t.date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    const entry = monthly.get(key) ?? { spend: 0, credits: 0, count: 0 };
    const amt = Number(t.amount);
    if (amt >= 0) entry.spend += amt;
    else entry.credits += amt;
    entry.count += 1;
    monthly.set(key, entry);
  }
  const monthlySeries = [...monthly.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([month, v]) => ({
      month,
      spend: round2(v.spend),
      credits: round2(v.credits),
      count: v.count,
    }));

  // Category breakdown (top 10)
  const catMap = new Map<string, { spend: number; count: number; points: number }>();
  for (const t of report.transactions) {
    const c = t.amexCategory || "Uncategorized";
    const e = catMap.get(c) ?? { spend: 0, count: 0, points: 0 };
    const amt = Number(t.amount);
    if (amt > 0) e.spend += amt;
    e.count += 1;
    e.points += t.pointsEarned;
    catMap.set(c, e);
  }
  const categorySeries = [...catMap.entries()]
    .map(([name, v]) => ({
      name,
      spend: round2(v.spend),
      count: v.count,
      points: v.points,
    }))
    .sort((a, b) => b.spend - a.spend);

  return {
    plan,
    captured,
    missed,
    needsReview,
    totals: {
      capturedValue: round2(totalCaptured),
      maxValue: round2(totalMax),
      utilizationPct: totalMax > 0 ? Math.round((totalCaptured / totalMax) * 100) : 0,
    },
    valuation,
    monthlySeries,
    categorySeries,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
