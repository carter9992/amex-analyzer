import { Category, CategoryBreakdown, EMPTY_BREAKDOWN } from "../categories/types";
import { NormalizedTx } from "../parse/types";
import { categorizeTx } from "../categories/map";
import { Card, CardSimulation, RewardRule } from "./types";
import { BehaviorSignals, computeSignals } from "./signals";

/**
 * Apply a card's reward rules to a category breakdown and return
 * points + per-category breakdown (respecting annual caps).
 *
 * Portal-only rules are ignored in MVP (we can't tell from a statement
 * whether a charge was booked via a specific portal). The UI surfaces
 * this caveat under "assumptions".
 */
function applyRewardRules(
  card: Card,
  categorySpend: CategoryBreakdown,
): CardSimulation["rewardBreakdown"] {
  const breakdown: CardSimulation["rewardBreakdown"] = [];
  // Track remaining spend per category and cumulative spend applied to a cap.
  const remaining = { ...categorySpend };
  const capUsed: Record<string, number> = {};

  for (const rule of card.rewardRules) {
    if (rule.portalOnly) continue;
    const cats: Category[] =
      rule.category === "all"
        ? (Object.keys(remaining) as Category[]).filter(
            (c) => c !== "fees_credits" && (remaining[c] ?? 0) > 0,
          )
        : [rule.category];

    for (const cat of cats) {
      const avail = remaining[cat] ?? 0;
      if (avail <= 0) continue;
      let eligible = avail;
      if (rule.annualCap) {
        const key = `${card.id}:${rule.annualCap}:${rule.multiplier}`;
        const used = capUsed[key] ?? 0;
        const headroom = Math.max(0, rule.annualCap - used);
        eligible = Math.min(eligible, headroom);
        if (eligible <= 0) continue;
        capUsed[key] = used + eligible;
      }
      const earned = eligible * rule.multiplier;
      breakdown.push({
        category: rule.category,
        spend: eligible,
        multiplier: rule.multiplier,
        capped: rule.annualCap !== undefined && eligible < avail,
        earnedPoints: earned,
      });
      remaining[cat] = avail - eligible;
    }
  }
  return breakdown;
}

export function simulateCard(
  card: Card,
  txs: NormalizedTx[],
  signalsIn?: BehaviorSignals,
): CardSimulation {
  const signals = signalsIn ?? computeSignals(txs);
  const categorySpend: CategoryBreakdown = { ...EMPTY_BREAKDOWN };
  for (const t of txs) {
    if (t.isCredit) continue;
    if (t.tags.includes("refund_pair")) continue;
    const cat = categorizeTx(t);
    categorySpend[cat] += t.amount;
  }

  const rewardBreakdown = applyRewardRules(card, categorySpend);
  const pointsEarned = rewardBreakdown.reduce((a, b) => a + b.earnedPoints, 0);

  const rewardsValueUsd = card.valuation.isCash
    ? pointsEarned
    : pointsEarned * card.valuation.defaultCpp;

  const benefitBreakdown = card.benefits.map((b) => {
    const usage = clamp01(b.estimateUsage(signals));
    const estimatedValue = round2(b.maxValue * usage);
    return {
      id: b.id,
      name: b.name,
      maxValue: b.maxValue,
      estimatedUsagePct: Math.round(usage * 100),
      estimatedValue,
    };
  });
  const benefitsValueUsd = benefitBreakdown.reduce(
    (a, b) => a + b.estimatedValue,
    0,
  );

  const netValueUsd = round2(rewardsValueUsd + benefitsValueUsd - card.annualFee);

  return {
    card,
    categorySpend,
    pointsEarned: Math.round(pointsEarned),
    rewardsValueUsd: round2(rewardsValueUsd),
    benefitsValueUsd: round2(benefitsValueUsd),
    benefitBreakdown,
    annualFee: card.annualFee,
    netValueUsd,
    rewardBreakdown,
  };
}

export function simulateCatalog(
  cards: Card[],
  txs: NormalizedTx[],
): CardSimulation[] {
  const signals = computeSignals(txs);
  return cards
    .map((c) => simulateCard(c, txs, signals))
    .sort((a, b) => b.netValueUsd - a.netValueUsd);
}

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}
