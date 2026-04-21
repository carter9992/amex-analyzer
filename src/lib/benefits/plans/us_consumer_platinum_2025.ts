// ============================================================================
// EDIT HERE: 2025 US Consumer Platinum benefit rules.
// Each rule is self-contained. Add, disable, or tweak individual rules without
// touching the engine. See src/lib/benefits/types.ts for the shape.
//
// Matching priority (handled by engine): merchant regex > category regex >
// extended-details regex. The first match wins for confidence scoring.
// ============================================================================

import { BenefitPlan, BenefitRule } from "../types";

const rules: BenefitRule[] = [
  {
    id: "uber_cash_monthly",
    name: "Uber Cash",
    description:
      "$15 monthly Uber credit, +$20 bonus in December (rides or Uber Eats). Max $200/yr.",
    maxValue: 200,
    perPeriodValue: 15,
    cadence: "monthly",
    merchantPatterns: [/^UBER( |$)/, /UBER\s*EATS/, /UBER\s*\*/],
    notes:
      "Engine adds $5 to the December cap to reflect the annual year-end $20 bonus (15+5).",
    enabled: true,
  },
  {
    id: "digital_entertainment_monthly",
    name: "Digital Entertainment",
    description:
      "$20/month credit on Disney+, Hulu, ESPN+, NYT, WSJ, Peacock, SiriusXM. Max $240/yr.",
    maxValue: 240,
    perPeriodValue: 20,
    cadence: "monthly",
    merchantPatterns: [
      /DISNEY\s*PLUS|DISNEY\+|DISNEYPLUS/i,
      /\bHULU\b/i,
      /ESPN\s*\+?/i,
      /\bNYT(IMES)?\b/i,
      /WALL\s*STREET\s*JOURNAL|WSJ/i,
      /\bPEACOCK\b/i,
      /SIRIUSXM|SIRIUS\s*XM/i,
    ],
    enabled: true,
  },
  {
    id: "saks_semiannual",
    name: "Saks Fifth Avenue",
    description:
      "$50 credit Jan–Jun, $50 credit Jul–Dec at Saks Fifth Avenue. Max $100/yr.",
    maxValue: 100,
    perPeriodValue: 50,
    cadence: "semiannual",
    merchantPatterns: [/\bSAKS\b/i],
    enabled: true,
  },
  {
    id: "clear_annual",
    name: "CLEAR Plus",
    description: "Up to $209 annual statement credit for CLEAR Plus.",
    maxValue: 209,
    perPeriodValue: 209,
    cadence: "annual",
    merchantPatterns: [/CLEAR\s*PLUS|CLEARME|\bCLEAR\*/i],
    enabled: true,
  },
  {
    id: "walmart_plus_monthly",
    name: "Walmart+ Membership",
    description:
      "$12.95/month Walmart+ monthly membership credit. Max ~$155/yr.",
    maxValue: 155.4,
    perPeriodValue: 12.95,
    cadence: "monthly",
    merchantPatterns: [/WALMART\s*\+|WALMART\.COM|WM\s*PLUS/i],
    amountMin: 10,
    amountMax: 20,
    enabled: true,
  },
  {
    id: "equinox_annual",
    name: "Equinox",
    description: "Up to $300 in annual Equinox statement credits.",
    maxValue: 300,
    perPeriodValue: 300,
    cadence: "annual",
    merchantPatterns: [/\bEQUINOX\b/i],
    enabled: true,
  },
  {
    id: "hotel_credit_fhr_annual",
    name: "Hotel Credit (FHR / The Hotel Collection)",
    description:
      "Up to $200 credit on prepaid Fine Hotels & Resorts / Hotel Collection stays (2+ nights).",
    maxValue: 200,
    perPeriodValue: 200,
    cadence: "annual",
    // Intentionally narrow: only match when the extended details actually
    // mention FHR / Hotel Collection. Plain Travel-Lodging hits don't prove
    // the stay was booked through the eligible channels.
    extendedDetailsPatterns: [
      /FINE\s+HOTELS/i,
      /\bFHR\b/i,
      /HOTEL\s+COLLECTION/i,
    ],
    confidence: () => "low",
    notes:
      "Matches only when the raw statement text contains FHR / Hotel Collection signals; routes to Needs Review.",
    enabled: true,
  },
  {
    id: "airline_incidental_annual",
    name: "Airline Incidental Fee Credit (legacy)",
    description:
      "Historical benefit: up to $200 in airline incidentals (bags, seat selection, inflight). Replaced by Resy credits on newer Platinum variants.",
    maxValue: 200,
    perPeriodValue: 200,
    cadence: "annual",
    categoryPatterns: [/Travel-Airline/i],
    amountMin: 0.01,
    amountMax: 50,
    notes:
      "Loose heuristic (airline charges under $50). Always routes to Needs Review.",
    confidence: () => "low",
    enabled: true,
  },
];

export const PLAN_US_CONSUMER_PLATINUM_2025: BenefitPlan = {
  id: "us_consumer_platinum_2025",
  label: "US Consumer Platinum (2025)",
  description:
    "Default 2025 US consumer Platinum benefits. Adjust any rule in src/lib/benefits/plans/us_consumer_platinum_2025.ts.",
  totalAnnualValue: rules
    .filter((r) => r.enabled)
    .reduce((a, r) => a + r.maxValue, 0),
  rules,
};
