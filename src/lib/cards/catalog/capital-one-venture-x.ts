import { Card } from "../types";
import { logisticFromDollars } from "../signals";

export const CARD_CAPITAL_ONE_VENTURE_X: Card = {
  id: "capital_one_venture_x",
  name: "Capital One Venture X",
  issuer: "Capital One",
  annualFee: 395,
  pointCurrency: "cap1_miles",
  valuation: {
    defaultCpp: 0.0175, // transfer partners mid-range
    rangeCpp: { low: 0.01, high: 0.02 },
  },
  rewardRules: [
    { category: "flights", multiplier: 10, portalOnly: true, note: "10x hotels/rental cars via Capital One Travel" },
    { category: "hotels", multiplier: 10, portalOnly: true },
    { category: "all", multiplier: 2 },
  ],
  benefits: [
    {
      id: "travel_credit_300",
      name: "$300 Capital One Travel credit",
      maxValue: 300,
      description: "Statement credit toward Capital One Travel portal bookings.",
      estimateUsage: (s) => (s.hasAnyTravel ? 0.85 : 0.2),
    },
    {
      id: "anniversary_miles",
      name: "10,000-mile anniversary bonus",
      maxValue: 100, // 10k miles @ 1 cpp baseline
      description: "10,000 bonus miles per year.",
      estimateUsage: () => 1,
    },
    {
      id: "priority_pass",
      name: "Priority Pass + Capital One Lounges",
      maxValue: 150,
      description: "Amortized lounge access for frequent flyers.",
      estimateUsage: (s) => logisticFromDollars(s.flightsSpend, 1500),
    },
  ],
};
