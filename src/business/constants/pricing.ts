export const planKeys = ["free", "pro", "business"] as const;

export type PlanKey = (typeof planKeys)[number];

export const featureKeysByPlan = {
  free: ["one", "two", "three", "four"] as const,
  pro: ["one", "two", "three", "four", "five"] as const,
  business: ["one", "two", "three", "four", "five", "six"] as const,
};

export const highlightKeys = ["one", "two", "three"] as const;

export const faqKeys = ["one", "two", "three", "four", "five"] as const;

/**
 * Each plan's working pace, as a clay metronome in the colour of its badge:
 * the bigger the plan, the shorter the beat (in seconds).
 */
export const PLAN_METRONOMES: Record<
  PlanKey,
  { className: string; beat: number; pebbles: number }
> = {
  free: { className: "text-chart-4", beat: 1.5, pebbles: 1 },
  pro: { className: "text-chart-1", beat: 1.15, pebbles: 2 },
  business: { className: "text-chart-2", beat: 0.85, pebbles: 3 },
};
