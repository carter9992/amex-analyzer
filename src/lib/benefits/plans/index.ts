import { BenefitPlan } from "../types";
import { PLAN_US_CONSUMER_PLATINUM_2025 } from "./us_consumer_platinum_2025";
import { PLAN_US_CONSUMER_PLATINUM_2026 } from "./us_consumer_platinum_2026";

export const BENEFIT_PLANS: Record<string, BenefitPlan> = {
  [PLAN_US_CONSUMER_PLATINUM_2025.id]: PLAN_US_CONSUMER_PLATINUM_2025,
  [PLAN_US_CONSUMER_PLATINUM_2026.id]: PLAN_US_CONSUMER_PLATINUM_2026,
};

export const DEFAULT_PLAN_ID = PLAN_US_CONSUMER_PLATINUM_2025.id;

export function getPlan(planId?: string | null): BenefitPlan {
  const id = planId ?? DEFAULT_PLAN_ID;
  return BENEFIT_PLANS[id] ?? BENEFIT_PLANS[DEFAULT_PLAN_ID];
}

export function listPlans(): BenefitPlan[] {
  return Object.values(BENEFIT_PLANS);
}
