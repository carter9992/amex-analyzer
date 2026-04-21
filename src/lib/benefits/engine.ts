import { NormalizedTx } from "../parse/types";
import {
  BenefitMatchSummary,
  BenefitPlan,
  BenefitRule,
  Cadence,
  ConfidenceLevel,
} from "./types";

/** Generate every period within [start, end] (inclusive) for a cadence. */
function enumeratePeriods(
  cadence: Cadence,
  start: Date,
  end: Date,
): { key: string; start: Date; end: Date }[] {
  const out: { key: string; start: Date; end: Date }[] = [];
  const s = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()),
  );
  const e = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()),
  );

  if (cadence === "monthly") {
    let cur = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), 1));
    while (cur <= e) {
      const y = cur.getUTCFullYear();
      const m = cur.getUTCMonth();
      const periodEnd = new Date(Date.UTC(y, m + 1, 0, 23, 59, 59));
      const clampedStart = cur < s ? cur : cur; // keep full month window
      out.push({
        key: `${y}-${String(m + 1).padStart(2, "0")}`,
        start: clampedStart,
        end: periodEnd,
      });
      cur = new Date(Date.UTC(y, m + 1, 1));
    }
    return out;
  }

  if (cadence === "quarterly") {
    let cur = new Date(
      Date.UTC(s.getUTCFullYear(), Math.floor(s.getUTCMonth() / 3) * 3, 1),
    );
    while (cur <= e) {
      const y = cur.getUTCFullYear();
      const m = cur.getUTCMonth();
      const q = Math.floor(m / 3) + 1;
      const periodEnd = new Date(Date.UTC(y, m + 3, 0, 23, 59, 59));
      out.push({ key: `${y}-Q${q}`, start: cur, end: periodEnd });
      cur = new Date(Date.UTC(y, m + 3, 1));
    }
    return out;
  }

  if (cadence === "semiannual") {
    let y = s.getUTCFullYear();
    while (true) {
      const h1Start = new Date(Date.UTC(y, 0, 1));
      const h1End = new Date(Date.UTC(y, 6, 0, 23, 59, 59));
      const h2Start = new Date(Date.UTC(y, 6, 1));
      const h2End = new Date(Date.UTC(y, 12, 0, 23, 59, 59));
      if (h1End >= s && h1Start <= e)
        out.push({ key: `${y}-H1`, start: h1Start, end: h1End });
      if (h2End >= s && h2Start <= e)
        out.push({ key: `${y}-H2`, start: h2Start, end: h2End });
      if (y >= e.getUTCFullYear()) break;
      y++;
    }
    return out;
  }

  // annual
  let y = s.getUTCFullYear();
  while (y <= e.getUTCFullYear()) {
    out.push({
      key: `${y}`,
      start: new Date(Date.UTC(y, 0, 1)),
      end: new Date(Date.UTC(y, 12, 0, 23, 59, 59)),
    });
    y++;
  }
  return out;
}

function ruleActive(rule: BenefitRule, periodStart: Date, periodEnd: Date) {
  if (!rule.enabled) return false;
  if (rule.effectiveFrom && periodEnd < new Date(rule.effectiveFrom))
    return false;
  if (rule.effectiveTo && periodStart > new Date(rule.effectiveTo)) return false;
  return true;
}

type TxWithIndex = NormalizedTx & { _i: number };

function matchTx(rule: BenefitRule, tx: NormalizedTx) {
  let byMerchant = false;
  let byCategory = false;
  let byExtended = false;
  if (rule.merchantPatterns?.some((r) => r.test(tx.merchantNorm))) byMerchant = true;
  if (!byMerchant && rule.categoryPatterns && tx.amexCategory) {
    byCategory = rule.categoryPatterns.some((r) => r.test(tx.amexCategory!));
  }
  if (
    !byMerchant &&
    !byCategory &&
    rule.extendedDetailsPatterns &&
    tx.rawExtended
  ) {
    byExtended = rule.extendedDetailsPatterns.some((r) =>
      r.test(tx.rawExtended!),
    );
  }
  return { byMerchant, byCategory, byExtended };
}

function inferConfidence(
  rule: BenefitRule,
  byMerchant: boolean,
  byCategory: boolean,
  byExtended: boolean,
  tx: NormalizedTx,
): ConfidenceLevel {
  if (rule.confidence) {
    return rule.confidence({
      tx,
      matchedByMerchant: byMerchant,
      matchedByCategory: byCategory,
      matchedByExtended: byExtended,
    });
  }
  if (byMerchant) return "high";
  if (byCategory) return "medium";
  return "low";
}

export function runBenefitEngine(
  plan: BenefitPlan,
  txs: NormalizedTx[],
  rangeStart: Date,
  rangeEnd: Date,
): BenefitMatchSummary[] {
  const txi: TxWithIndex[] = txs.map((t, i) => ({ ...t, _i: i }));
  const results: BenefitMatchSummary[] = [];

  for (const rule of plan.rules) {
    const periods = enumeratePeriods(rule.cadence, rangeStart, rangeEnd);
    for (const p of periods) {
      if (!ruleActive(rule, p.start, p.end)) continue;

      const matchedIdx: number[] = [];
      let summed = 0;
      let strongestConfidence: ConfidenceLevel | null = null;

      for (const tx of txi) {
        if (tx.isCredit) continue;
        if (tx.tags.includes("refund_pair")) continue;
        if (tx.date < p.start || tx.date > p.end) continue;
        if (rule.amountMin !== undefined && tx.amount < rule.amountMin) continue;
        if (rule.amountMax !== undefined && tx.amount > rule.amountMax) continue;
        const m = matchTx(rule, tx);
        if (!m.byMerchant && !m.byCategory && !m.byExtended) continue;
        matchedIdx.push(tx._i);
        summed += tx.amount;
        const conf = inferConfidence(
          rule,
          m.byMerchant,
          m.byCategory,
          m.byExtended,
          tx,
        );
        if (strongestConfidence === null) strongestConfidence = conf;
        else if (conf === "high" && strongestConfidence !== "high")
          strongestConfidence = "high";
        else if (conf === "medium" && strongestConfidence === "low")
          strongestConfidence = "medium";
      }

      // Per-period cap. Give December a small boost for uber cash bonus.
      let perPeriodCap = rule.perPeriodValue;
      if (
        rule.id === "uber_cash_monthly" &&
        p.start.getUTCMonth() === 11 /* Dec */
      ) {
        perPeriodCap = 35; // 15 + 20
      }

      const capped = Math.min(summed, perPeriodCap);
      results.push({
        benefitId: rule.id,
        benefitName: rule.name,
        cadence: rule.cadence,
        periodKey: p.key,
        matchedTxIndexes: matchedIdx,
        matchedAmount: round2(capped),
        maxValue: perPeriodCap,
        confidence: strongestConfidence ?? "low",
        notes: rule.notes,
      });
    }
  }
  return results;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
