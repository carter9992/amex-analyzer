import { CardSimulation } from "./types";
import { BehaviorSignals } from "./signals";

export type Insight = {
  tone: "positive" | "warn" | "neutral";
  text: string;
};

export function generateInsights(
  sims: CardSimulation[],
  currentCardId: string,
  signals: BehaviorSignals,
): Insight[] {
  const out: Insight[] = [];
  if (sims.length === 0) return out;

  const best = sims[0];
  const current = sims.find((s) => s.card.id === currentCardId) ?? sims[0];
  const delta = best.netValueUsd - current.netValueUsd;

  if (best.card.id !== currentCardId && delta > 100) {
    out.push({
      tone: "positive",
      text: `Best net value this period: ${best.card.name} at ~$${fmt(best.netValueUsd)} (+$${fmt(delta)} vs your current card).`,
    });
  } else if (best.card.id === currentCardId) {
    out.push({
      tone: "positive",
      text: `${current.card.name} topped the simulation this period. Your current setup looks aligned with your spending.`,
    });
  } else if (delta <= 100) {
    out.push({
      tone: "neutral",
      text: `Top alternatives beat your current card by less than $100 — likely not worth switching.`,
    });
  }

  // Category-driven insights
  if (signals.diningRatio >= 0.2) {
    out.push({
      tone: "neutral",
      text: `~${pct(signals.diningRatio)} of your spend is dining. Cards with dining multipliers (Amex Gold 4x, Sapphire Reserve 3x) outperform flat-rate cards.`,
    });
  }
  if (signals.groceriesRatio >= 0.15) {
    out.push({
      tone: "neutral",
      text: `~${pct(signals.groceriesRatio)} of your spend is groceries. Amex Gold's 4x on US supermarkets (cap $25k) would earn the most MR here.`,
    });
  }
  if (signals.categorySpend.gas > 1200) {
    out.push({
      tone: "neutral",
      text: `Gas spend > $1,200 — Citi Premier's 3x on gas is the highest non-cap bonus in the simulated set.`,
    });
  }

  // Platinum-specific benefit coverage insight
  const platinum = sims.find((s) => s.card.id === "amex_platinum");
  if (platinum) {
    const usedBenefits = platinum.benefitBreakdown.filter((b) => b.estimatedValue > 0);
    const missedPlatMax = platinum.benefitBreakdown
      .filter((b) => b.estimatedValue === 0 && b.maxValue > 0)
      .reduce((a, b) => a + b.maxValue, 0);
    if (missedPlatMax >= 500) {
      out.push({
        tone: "warn",
        text: `Platinum's card value hinges on its credits. You're estimated to be leaving ~$${fmt(missedPlatMax)} on the table (Saks, CLEAR, Walmart+, Equinox, etc.).`,
      });
    }
    if (usedBenefits.length <= 2 && sims.some((s) => s.card.annualFee < 200)) {
      out.push({
        tone: "warn",
        text: `Only ${usedBenefits.length} Platinum benefits produced value in the simulation. A simpler cashback or travel card may outperform on net value alone.`,
      });
    }
  }

  // Flat cashback check — if it beats premium cards, call it out.
  const flat = sims.find((s) => s.card.id === "flat_2pct_cashback");
  const premiums = sims.filter((s) => s.card.annualFee >= 300);
  if (flat && premiums.length && flat.netValueUsd > Math.max(...premiums.map((s) => s.netValueUsd))) {
    out.push({
      tone: "neutral",
      text: `A no-fee 2% cashback card beats every premium card in this simulation. Premium annual fees aren't earning back their cost on your current spend.`,
    });
  }

  return out;
}

function fmt(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}
function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}
