import { Category } from "../categories/types";
import { BehaviorSignals } from "./signals";

export type PointCurrency =
  | "cashback_usd"
  | "mr" // Amex Membership Rewards
  | "ur" // Chase Ultimate Rewards
  | "cap1_miles" // Capital One Venture miles
  | "citi_typ"; // Citi ThankYou

/** Valuation assumptions for a card's points. */
export type CardValuation = {
  defaultCpp: number; // dollars per point for baseline comparison
  /** Optional lower/upper bounds used in assumptions UI. */
  rangeCpp?: { low: number; high: number };
  /** If true, "points" are already USD (flat cashback). */
  isCash?: boolean;
};

/** One reward tier applied to spend in a single category. */
export type RewardRule = {
  category: Category | "all";
  multiplier: number; // e.g., 5 for 5x
  /** Per-year spend cap for this rule, if any. */
  annualCap?: number;
  /** Require spend to be made through a specific portal to qualify. */
  portalOnly?: boolean;
  note?: string;
};

/** A card-level benefit we estimate value on. */
export type CardBenefit = {
  id: string;
  name: string;
  maxValue: number; // $/year
  description: string;
  /**
   * Return a fraction [0..1] of max value this user is likely to capture,
   * given their observed spending. Conservative estimates preferred.
   */
  estimateUsage: (signals: BehaviorSignals) => number;
};

export type Card = {
  id: string;
  name: string;
  issuer: "Amex" | "Chase" | "Capital One" | "Citi" | "Other";
  annualFee: number;
  pointCurrency: PointCurrency;
  valuation: CardValuation;
  /** Rules are evaluated top-down; first matching category wins for each tx. */
  rewardRules: RewardRule[];
  benefits: CardBenefit[];
  notes?: string;
};

export type CardSimulation = {
  card: Card;
  categorySpend: Record<Category, number>; // pass-through for UI
  pointsEarned: number; // already-converted if cashback
  rewardsValueUsd: number;
  benefitsValueUsd: number;
  benefitBreakdown: {
    id: string;
    name: string;
    maxValue: number;
    estimatedUsagePct: number;
    estimatedValue: number;
  }[];
  annualFee: number;
  netValueUsd: number; // rewards + benefits - fee
  /** For transparency in UI. */
  rewardBreakdown: {
    category: Category | "all";
    spend: number;
    multiplier: number;
    capped: boolean;
    earnedPoints: number;
  }[];
};
