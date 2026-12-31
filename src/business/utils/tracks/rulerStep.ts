/**
 * Every which number a ruler shows: 1, 2, 5, 10, 20, 50 and so on, the first
 * that keeps them `gap` apart when one number takes `unit` (px).
 */
export function rulerStep(unit: number, gap: number): number {
  if (unit <= 0) return Infinity;
  const least = gap / unit;
  const decade = 10 ** Math.max(Math.floor(Math.log10(least)), 0);
  return [1, 2, 5, 10].map((step) => step * decade).find((s) => s >= least)!;
}
