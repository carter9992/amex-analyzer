import { Card } from "../types";

export const CARD_CITI_PREMIER: Card = {
  id: "citi_premier",
  name: "Citi Strata Premier",
  issuer: "Citi",
  annualFee: 95,
  pointCurrency: "citi_typ",
  valuation: {
    defaultCpp: 0.013,
    rangeCpp: { low: 0.01, high: 0.018 },
  },
  rewardRules: [
    { category: "flights", multiplier: 10, portalOnly: true, note: "10x via CitiTravel.com" },
    { category: "hotels", multiplier: 10, portalOnly: true },
    { category: "dining", multiplier: 3 },
    { category: "groceries", multiplier: 3 },
    { category: "gas", multiplier: 3 },
    { category: "flights", multiplier: 3, note: "Direct airline fallback" },
    { category: "hotels", multiplier: 3, note: "Direct hotel fallback" },
    { category: "all", multiplier: 1 },
  ],
  benefits: [
    {
      id: "hotel_savings",
      name: "$100 annual hotel savings",
      maxValue: 100,
      description: "$500 hotel stay booked via Citi Travel earns $100 off.",
      estimateUsage: (s) => (s.hotelsSpend >= 500 ? 1 : s.hotelsSpend / 500),
    },
  ],
};
