export const planKeys = ["free", "pro", "business"] as const;

export type PlanKey = (typeof planKeys)[number];

export const featureKeysByPlan = {
  free: ["one", "two", "three", "four"] as const,
  pro: ["one", "two", "three", "four", "five"] as const,
  business: ["one", "two", "three", "four", "five", "six"] as const,
};

export const highlightKeys = ["one", "two", "three"] as const;

export const faqKeys = ["one", "two", "three", "four", "five"] as const;

/** Each plan's working pace: so many hops on the same length of a timeline. */
export const PLAN_HOPS: Record<PlanKey, number> = {
  free: 3,
  pro: 5,
  business: 8,
};
