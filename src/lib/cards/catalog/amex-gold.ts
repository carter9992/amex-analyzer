import { Card } from "../types";
import { fractionMonthsUsed, logisticFromDollars } from "../signals";

export const CARD_AMEX_GOLD: Card = {
  id: "amex_gold",
  name: "Amex Gold",
  issuer: "Amex",
  annualFee: 325,
  pointCurrency: "mr",
  valuation: {
    defaultCpp: 0.012,
    rangeCpp: { low: 0.006, high: 0.015 },
  },
  rewardRules: [
    // Gold's dining + groceries caps. 25k cap on groceries.
    { category: "dining", multiplier: 4, note: "4x at restaurants worldwide (includes takeout/delivery in the US)" },
    {
      category: "groceries",
      multiplier: 4,
      annualCap: 25000,
      note: "4x at US supermarkets up to $25k/yr",
    },
    { category: "flights", multiplier: 3, note: "3x on flights booked direct with airlines or Amex Travel" },
    { category: "all", multiplier: 1 },
  ],
  benefits: [
    {
      id: "dining_credit",
      name: "$120 annual dining credit (Grubhub/Resy)",
      maxValue: 120,
      description: "Up to $10/mo across eligible dining merchants.",
      estimateUsage: (s) => logisticFromDollars(s.categorySpend.dining, 4000),
    },
    {
      id: "uber_cash",
      name: "$120 Uber Cash",
      maxValue: 120,
      description: "$10/mo Uber credit.",
      estimateUsage: (s) => fractionMonthsUsed(s.uberMonthsHit, s.monthsCovered),
    },
    {
      id: "resy_credit",
      name: "$100 Resy credit",
      maxValue: 100,
      description: "Semiannual credits at Resy restaurants.",
      estimateUsage: (s) => logisticFromDollars(s.categorySpend.dining, 4000) * 0.5,
    },
    {
      id: "dunkin_credit",
      name: "$84 Dunkin' Donuts credit",
      maxValue: 84,
      description: "Monthly Dunkin' credit.",
      estimateUsage: () => 0, // No reliable signal in MVP.
    },
  ],
};
