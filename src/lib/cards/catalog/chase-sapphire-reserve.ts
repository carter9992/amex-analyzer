import { Card } from "../types";
import { logisticFromDollars } from "../signals";

export const CARD_CHASE_SAPPHIRE_RESERVE: Card = {
  id: "chase_sapphire_reserve",
  name: "Chase Sapphire Reserve",
  issuer: "Chase",
  annualFee: 550,
  pointCurrency: "ur",
  valuation: {
    defaultCpp: 0.0175, // 1.5x portal boost + transfer partners
    rangeCpp: { low: 0.01, high: 0.021 },
  },
  rewardRules: [
    { category: "flights", multiplier: 10, portalOnly: true, note: "10x on flights via Chase Travel" },
    { category: "hotels", multiplier: 10, portalOnly: true, note: "10x hotels via Chase Travel" },
    { category: "dining", multiplier: 3 },
    { category: "travel_other", multiplier: 3 },
    { category: "rideshare", multiplier: 3 },
    { category: "flights", multiplier: 3, note: "Direct airline (non-portal fallback)" },
    { category: "hotels", multiplier: 3, note: "Direct hotel (non-portal fallback)" },
    { category: "all", multiplier: 1 },
  ],
  benefits: [
    {
      id: "travel_credit_300",
      name: "$300 annual travel credit",
      maxValue: 300,
      description: "Statement credit against travel purchases.",
      estimateUsage: (s) => (s.hasAnyTravel ? 1 : 0.3),
    },
    {
      id: "doordash_credit",
      name: "DoorDash credits",
      maxValue: 60,
      description: "Monthly DashPass & delivery credits.",
      estimateUsage: (s) => logisticFromDollars(s.categorySpend.dining, 5000),
    },
    {
      id: "priority_pass",
      name: "Priority Pass lounges",
      maxValue: 150,
      description: "Amortized annual value for frequent flyers.",
      estimateUsage: (s) => logisticFromDollars(s.flightsSpend, 1500),
    },
    {
      id: "global_entry",
      name: "Global Entry / TSA PreCheck",
      maxValue: 100,
      description: "Amortized at ~$20/yr.",
      estimateUsage: () => 0.2,
    },
  ],
};
