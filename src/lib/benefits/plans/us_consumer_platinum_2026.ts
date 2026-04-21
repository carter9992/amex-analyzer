// ============================================================================
// EDIT HERE: 2026 plan. Currently a thin copy of 2025 as a placeholder. When
// Amex updates benefits for 2026 (or a refresh mid-year), diverge this file
// from the 2025 plan. `AnalysisReport.assumptions` snapshots the plan that was
// active at the time a report ran, so old reports stay frozen.
// ============================================================================

import { BenefitPlan } from "../types";
import { PLAN_US_CONSUMER_PLATINUM_2025 } from "./us_consumer_platinum_2025";

export const PLAN_US_CONSUMER_PLATINUM_2026: BenefitPlan = {
  ...PLAN_US_CONSUMER_PLATINUM_2025,
  id: "us_consumer_platinum_2026",
  label: "US Consumer Platinum (2026, preview)",
  description:
    "Placeholder — duplicates 2025 rules until the 2026 benefit sheet is codified.",
};
