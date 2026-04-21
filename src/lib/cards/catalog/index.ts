import { Card } from "../types";
import { CARD_AMEX_PLATINUM } from "./amex-platinum";
import { CARD_CHASE_SAPPHIRE_RESERVE } from "./chase-sapphire-reserve";
import { CARD_CHASE_SAPPHIRE_PREFERRED } from "./chase-sapphire-preferred";
import { CARD_CAPITAL_ONE_VENTURE_X } from "./capital-one-venture-x";
import { CARD_AMEX_GOLD } from "./amex-gold";
import { CARD_CITI_PREMIER } from "./citi-premier";
import { CARD_FLAT_2PCT_CASHBACK } from "./flat-cashback";

export const CARD_CATALOG: Card[] = [
  CARD_AMEX_PLATINUM,
  CARD_CHASE_SAPPHIRE_RESERVE,
  CARD_CHASE_SAPPHIRE_PREFERRED,
  CARD_CAPITAL_ONE_VENTURE_X,
  CARD_AMEX_GOLD,
  CARD_CITI_PREMIER,
  CARD_FLAT_2PCT_CASHBACK,
];

export const CURRENT_CARD_ID = CARD_AMEX_PLATINUM.id;

export function getCardById(id: string): Card | undefined {
  return CARD_CATALOG.find((c) => c.id === id);
}
