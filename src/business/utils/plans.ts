import {
  type MarketplacePlanKey,
  marketplacePlanKeys,
} from "@/src/business/constants/plans";

/** The plans whose models a member of this plan can download, its own the last. */
export function includedPlans(plan: MarketplacePlanKey): MarketplacePlanKey[] {
  return marketplacePlanKeys.slice(0, marketplacePlanKeys.indexOf(plan) + 1);
}
