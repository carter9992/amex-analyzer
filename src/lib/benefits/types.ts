import { NormalizedTx } from "../parse/types";

export type Cadence = "monthly" | "quarterly" | "semiannual" | "annual";
export type ConfidenceLevel = "high" | "medium" | "low";

export type BenefitRuleContext = {
  tx: NormalizedTx;
  matchedByMerchant: boolean;
  matchedByCategory: boolean;
  matchedByExtended: boolean;
};

export type BenefitRule = {
  id: string;
  name: string;
  description: string;
  /** Total cap over a full year regardless of cadence periods. */
  maxValue: number;
  /** Per-period cap. For annual = maxValue. */
  perPeriodValue: number;
  cadence: Cadence;
  merchantPatterns?: RegExp[];
  categoryPatterns?: RegExp[];
  extendedDetailsPatterns?: RegExp[];
  amountMin?: number;
  amountMax?: number;
  /** ISO date. Skip rule when period falls outside [from, to]. */
  effectiveFrom?: string;
  effectiveTo?: string;
  /**
   * Override default confidence. If omitted, the engine returns:
   * - high  when matched by merchant regex
   * - medium when matched only by category
   * - low   when matched only by extended-details keyword
   */
  confidence?: (ctx: BenefitRuleContext) => ConfidenceLevel;
  notes?: string;
  enabled: boolean;
};

export type BenefitPlan = {
  id: string;
  label: string;
  description: string;
  /** Absolute value of all perPeriodValue entries; pure display helper. */
  totalAnnualValue: number;
  rules: BenefitRule[];
};

export type BenefitMatchSummary = {
  benefitId: string;
  benefitName: string;
  cadence: Cadence;
  periodKey: string;
  matchedTxIndexes: number[]; // index into input tx array
  matchedAmount: number;
  maxValue: number;
  confidence: ConfidenceLevel;
  notes?: string;
};
