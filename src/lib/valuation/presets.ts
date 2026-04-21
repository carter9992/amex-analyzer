// ============================================================================
// EDIT HERE: Default Membership Rewards cents-per-point presets.
// Users can override these per-account in settings; these are the defaults.
// Stored as *dollars per point* for clean math (1 cpp = 0.01).
// ============================================================================

export type ValuationPresetKey = "cashOut" | "travel" | "transfer";

export type ValuationPreset = {
  key: ValuationPresetKey;
  label: string;
  cpp: number; // dollars per point (0.01 = 1 cpp)
  description: string;
};

export const VALUATION_PRESETS: Record<ValuationPresetKey, ValuationPreset> = {
  cashOut: {
    key: "cashOut",
    label: "Cash Out",
    cpp: 0.006,
    description: "Low-end baseline (e.g., statement credit, gift cards).",
  },
  travel: {
    key: "travel",
    label: "Travel",
    cpp: 0.01,
    description: "Amex Travel portal booking baseline.",
  },
  transfer: {
    key: "transfer",
    label: "Transfer Partners",
    cpp: 0.015,
    description:
      "Mid-range estimate for airline/hotel transfers, highly redemption-dependent.",
  },
};

export const VALUATION_DISCLAIMER =
  "Redemption value varies by choice, availability, and timing. Treat this as a range, not a fair-market valuation.";
