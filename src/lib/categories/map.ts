// ============================================================================
// EDIT HERE: Category mapping rules.
// Precedence: explicit merchant pattern > Amex category pattern > fallback.
// Keep patterns broad but not overlapping — e.g., Uber Eats is dining, Uber
// (rides) is rideshare. Add new patterns as you encounter new merchants.
// ============================================================================

import { NormalizedTx } from "../parse/types";
import { Category } from "./types";

type Rule = { pattern: RegExp; category: Category };

const MERCHANT_RULES: Rule[] = [
  // Rideshare vs food delivery: order matters — "UBER EATS" before "UBER".
  { pattern: /UBER\s*EATS|UBEREATS/, category: "dining" },
  { pattern: /DOORDASH|GRUBHUB|POSTMATES|SEAMLESS|CAVIAR|\bDELIVERY/i, category: "dining" },
  { pattern: /^UBER( |$)|UBER\*TRIP|LYFT/, category: "rideshare" },

  // Streaming / subscriptions
  {
    pattern:
      /NETFLIX|\bHULU\b|DISNEY(\s*PLUS|\+)?|HBO\s*MAX|MAX\.COM|SPOTIFY|APPLE\s*(MUSIC|TV)|ICLOUD|YOUTUBE\s*(PREMIUM|TV)|\bPEACOCK\b|PARAMOUNT\+|SIRIUSXM|SIRIUS\s*XM|NYT(IMES)?|WSJ|WASHINGTON\s*POST|ESPN\+|AUDIBLE|PATREON/i,
    category: "streaming",
  },

  // Airlines
  {
    pattern:
      /DELTA(\s+AIR)?|AMERICAN\s+AIRLINES|\bAA\.COM\b|UNITED\s+AIR|SOUTHWEST\s+AIRLINES|JETBLUE|ALASKA\s+AIR|SPIRIT\s+AIRLINES|FRONTIER\s+AIRLINES|HAWAIIAN\s+AIR|\bAIRLINE\b/i,
    category: "flights",
  },

  // Hotels / lodging brands
  {
    pattern:
      /MARRIOTT|HILTON|HYATT|\bIHG\b|HOLIDAY\s*INN|WESTIN|SHERATON|COURTYARD|RESIDENCE\s*INN|FOUR\s+SEASONS|RITZ[\s-]?CARLTON|KIMPTON|AIRBNB|\bVRBO\b|\bHOTEL\b/i,
    category: "hotels",
  },

  // Rental car / train / other travel
  {
    pattern:
      /HERTZ|AVIS|ENTERPRISE|NATIONAL\s+CAR|BUDGET\s+RENT|SIXT|TURO|AMTRAK|\bRAIL\b|PARKING|\bTOLL\b/i,
    category: "travel_other",
  },

  // Gas / fuel
  {
    pattern:
      /SHELL\b|CHEVRON|EXXON|MOBIL|TEXACO|BP\s*\#|\bBP\s+OIL\b|RACETRAC|SPEEDWAY|7[- ]?ELEVEN|QUIKTRIP|WAWA|SUNOCO|MARATHON\s+PETRO|\bGAS\b|FUEL\s*/i,
    category: "gas",
  },

  // Groceries
  {
    pattern:
      /WHOLE\s*FOODS|TRADER\s*JOE|SPROUTS|KROGER|PUBLIX|SAFEWAY|ALBERTSONS|HARRIS\s+TEETER|WEGMANS|COSTCO\s*WHOLESALE|SAMS\s*CLUB|ALDI|FAIRWAY|GIANT\s+EAGLE|STOP\s*&\s*SHOP|HY[\s-]?VEE|H[\s-]?E[\s-]?B\b|MARKET\s*BASKET/i,
    category: "groceries",
  },

  // Big retail (general retail)
  {
    pattern:
      /TARGET\b|WALMART\b|BEST\s*BUY|HOME\s*DEPOT|LOWES|MACYS|NORDSTROM|COSTCO|IKEA|SEPHORA|ULTA|BED\s*BATH|STAPLES|OFFICE\s*DEPOT|\bSAKS\b/i,
    category: "retail",
  },

  // Big online marketplaces (lean general/retail)
  { pattern: /AMAZON\.COM|AMZN\.COM|AMAZON\s+MARKET/i, category: "retail" },
];

function categoryFromAmex(amexCategory: string): Category | null {
  const c = amexCategory.toUpperCase();
  if (c.startsWith("RESTAURANT-")) return "dining";
  if (c.startsWith("TRAVEL-AIRLINE")) return "flights";
  if (c.startsWith("TRAVEL-LODGING")) return "hotels";
  if (c.startsWith("TRAVEL-CAR")) return "travel_other";
  if (c.startsWith("TRANSPORTATION-TAXIS")) return "rideshare";
  if (c.startsWith("TRANSPORTATION-FUEL")) return "gas";
  if (c.startsWith("TRANSPORTATION-")) return "travel_other";
  if (c.includes("GROCER")) return "groceries";
  if (c.startsWith("MERCHANDISE & SUPPLIES-INTERNET")) return "retail";
  if (c.startsWith("MERCHANDISE & SUPPLIES-")) return "retail";
  if (c.startsWith("COMMUNICATIONS-CABLE")) return "streaming";
  if (c.startsWith("ENTERTAINMENT-")) return "retail"; // movie theaters, events
  if (c.startsWith("FEES-") || c.startsWith("INTEREST")) return "fees_credits";
  return null;
}

export function categorizeTx(tx: NormalizedTx): Category {
  if (tx.isCredit) return "fees_credits";
  // Merchant rules win.
  for (const r of MERCHANT_RULES) {
    if (r.pattern.test(tx.merchantNorm)) return r.category;
  }
  // Then Amex-category.
  if (tx.amexCategory) {
    const c = categoryFromAmex(tx.amexCategory);
    if (c) return c;
  }
  return "general";
}
