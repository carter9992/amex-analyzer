import { Card } from "../types";

/**
 * Generic "2% on everything" baseline (think Wells Fargo Active Cash,
 * Citi Double Cash, Fidelity Visa). No annual fee, no benefits.
 */
export const CARD_FLAT_2PCT_CASHBACK: Card = {
  id: "flat_2pct_cashback",
  name: "2% Flat Cashback",
  issuer: "Other",
  annualFee: 0,
  pointCurrency: "cashback_usd",
  valuation: { defaultCpp: 1, isCash: true },
  rewardRules: [{ category: "all", multiplier: 0.02 }],
  benefits: [],
  notes:
    "Baseline comparison. Represents a no-fee flat-rate cashback card such as Wells Fargo Active Cash or Citi Double Cash.",
};
