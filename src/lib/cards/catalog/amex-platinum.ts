// ============================================================================
// EDIT HERE: Amex Platinum baseline card definition. Reward rates reflect the
// current US Consumer Platinum program (2025). Benefit usage is ESTIMATED
// from the user's observed behavior — see estimateUsage() per benefit.
// ============================================================================

import { Card } from "../types";
import { fractionMonthsUsed, logisticFromDollars } from "../signals";

export const CARD_AMEX_PLATINUM: Card = {
  id: "amex_platinum",
  name: "Amex Platinum",
  issuer: "Amex",
  annualFee: 695,
  pointCurrency: "mr",
  valuation: {
    defaultCpp: 0.01,
    rangeCpp: { low: 0.006, high: 0.015 },
  },
  rewardRules: [
    {
      category: "flights",
      multiplier: 5,
      note: "5x on flights booked directly with airlines or Amex Travel ($500k/cal-year cap, ignored for MVP).",
    },
    {
      category: "hotels",
      multiplier: 5,
      portalOnly: true,
      note: "5x on prepaid hotels via Amex Travel only.",
    },
    { category: "all", multiplier: 1 },
  ],
  benefits: [
    {
      id: "uber_cash",
      name: "Uber Cash",
      maxValue: 200,
      description: "$15/mo + $20 Dec bonus.",
      estimateUsage: (s) => fractionMonthsUsed(s.uberMonthsHit, s.monthsCovered),
    },
    {
      id: "digital_entertainment",
      name: "Digital Entertainment Credit",
      maxValue: 240,
      description: "$20/mo on eligible streaming + news.",
      estimateUsage: (s) =>
        fractionMonthsUsed(s.streamingMonthsHit, s.monthsCovered),
    },
    {
      id: "saks",
      name: "Saks Fifth Avenue",
      maxValue: 100,
      description: "$50 semi-annual.",
      estimateUsage: () => 0, // Will only appear if signal added in future.
    },
    {
      id: "clear",
      name: "CLEAR Plus",
      maxValue: 209,
      description: "Annual statement credit.",
      estimateUsage: () => 0,
    },
    {
      id: "walmart_plus",
      name: "Walmart+",
      maxValue: 155.4,
      description: "Monthly membership credit.",
      estimateUsage: () => 0,
    },
    {
      id: "equinox",
      name: "Equinox",
      maxValue: 300,
      description: "Annual gym credits.",
      estimateUsage: () => 0,
    },
    {
      id: "fhr_hotel_credit",
      name: "FHR / Hotel Collection credit",
      maxValue: 200,
      description: "Per-stay credit on eligible bookings.",
      estimateUsage: (s) =>
        // Give partial credit when real travel occurred; cap at 30% in MVP.
        s.hasAnyTravel ? 0.3 : 0,
    },
    {
      id: "global_entry",
      name: "Global Entry / TSA PreCheck",
      maxValue: 100,
      description: "One-time value amortized at ~$20/yr.",
      estimateUsage: () => 0.2,
    },
  ],
};
