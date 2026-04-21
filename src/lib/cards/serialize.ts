import { CardSimulation } from "./types";

/** Strip functions from a CardSimulation so it can cross the RSC boundary. */
export type CardSimulationView = {
  cardId: string;
  cardName: string;
  issuer: string;
  annualFee: number;
  pointCurrencyLabel: string;
  defaultCpp: number;
  isCash: boolean;
  pointsEarned: number;
  rewardsValueUsd: number;
  benefitsValueUsd: number;
  netValueUsd: number;
  benefitBreakdown: {
    id: string;
    name: string;
    maxValue: number;
    estimatedUsagePct: number;
    estimatedValue: number;
  }[];
  rewardBreakdown: {
    category: string;
    spend: number;
    multiplier: number;
    capped: boolean;
    earnedPoints: number;
  }[];
};

export function serializeSim(s: CardSimulation): CardSimulationView {
  return {
    cardId: s.card.id,
    cardName: s.card.name,
    issuer: s.card.issuer,
    annualFee: s.annualFee,
    pointCurrencyLabel: s.card.pointCurrency,
    defaultCpp: s.card.valuation.defaultCpp,
    isCash: !!s.card.valuation.isCash,
    pointsEarned: s.pointsEarned,
    rewardsValueUsd: s.rewardsValueUsd,
    benefitsValueUsd: s.benefitsValueUsd,
    netValueUsd: s.netValueUsd,
    benefitBreakdown: s.benefitBreakdown,
    rewardBreakdown: s.rewardBreakdown.map((b) => ({
      category: String(b.category),
      spend: b.spend,
      multiplier: b.multiplier,
      capped: b.capped,
      earnedPoints: b.earnedPoints,
    })),
  };
}
