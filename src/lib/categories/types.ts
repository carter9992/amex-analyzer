/**
 * Canonical spending categories used by the card-optimization engine.
 * Keep this set stable — every card's reward rules key off these names.
 */
export type Category =
  | "dining"
  | "groceries"
  | "flights"
  | "hotels"
  | "travel_other" // rental car, trains, cruises, parking, tolls not covered elsewhere
  | "rideshare"
  | "streaming"
  | "gas"
  | "retail"
  | "general"
  | "fees_credits"; // statement credits, fees, interest — excluded from earn

export type CategoryBreakdown = Record<Category, number>;

export const EMPTY_BREAKDOWN: CategoryBreakdown = {
  dining: 0,
  groceries: 0,
  flights: 0,
  hotels: 0,
  travel_other: 0,
  rideshare: 0,
  streaming: 0,
  gas: 0,
  retail: 0,
  general: 0,
  fees_credits: 0,
};
