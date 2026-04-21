// ============================================================================
// EDIT HERE: Membership Rewards point multipliers.
// Rules are tested top-down against the transaction's Amex category string.
// First match wins; otherwise `base` is used. Fees/interest can be excluded.
// ============================================================================

import { PointsConfig } from "./types";

export const POINTS_CONFIG: PointsConfig = {
  base: 1,
  categoryMultipliers: [
    {
      match: /^Travel-Airline/i,
      multiplier: 5,
      note: "5x MR on flights booked direct with airlines or via Amex Travel.",
    },
    {
      match: /^Travel-Lodging/i,
      multiplier: 5,
      note: "5x MR on prepaid hotels booked via Amex Travel.",
    },
  ],
  excludeCategories: [/^Fees-/i, /^Interest/i, /^Returned/i],
  honorExistingPointsColumn: true,
};

export const POINTS_ASSUMPTIONS_NOTE =
  "Point estimates assume booking conditions (e.g., direct airline / Amex Travel) that we can't verify from a statement alone. Treat totals as upper-bound estimates.";
