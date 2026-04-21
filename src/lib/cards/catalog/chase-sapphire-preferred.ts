import { Card } from "../types";

export const CARD_CHASE_SAPPHIRE_PREFERRED: Card = {
  id: "chase_sapphire_preferred",
  name: "Chase Sapphire Preferred",
  issuer: "Chase",
  annualFee: 95,
  pointCurrency: "ur",
  valuation: {
    defaultCpp: 0.0125,
    rangeCpp: { low: 0.01, high: 0.018 },
  },
  rewardRules: [
    { category: "flights", multiplier: 5, portalOnly: true, note: "5x via Chase Travel" },
    { category: "hotels", multiplier: 5, portalOnly: true },
    { category: "travel_other", multiplier: 2 },
    { category: "rideshare", multiplier: 2 },
    { category: "dining", multiplier: 3 },
    { category: "streaming", multiplier: 3 },
    { category: "all", multiplier: 1 },
  ],
  benefits: [
    {
      id: "annual_hotel_credit_50",
      name: "$50 annual hotel credit",
      maxValue: 50,
      description: "Statement credit via Chase Travel hotel stays.",
      estimateUsage: (s) => (s.hotelsSpend > 0 ? 0.75 : 0),
    },
  ],
};
