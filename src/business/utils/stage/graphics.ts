/** Pixels to draw at most: a big screen gets less than its full sharpness. */
const MAX_PIXELS = 3_600_000;
/** The same for a processor, which is much slower at it. */
const MAX_PIXELS_FRUGAL = 700_000;

let hasCard: boolean | null = null;

/**
 * Without a graphics card, or with a driver that the browser does not trust,
 * the processor draws in 3D and the page waits for every frame. The answer is
 * the same for the whole visit.
 */
export function hasGraphicsCard(): boolean {
  if (hasCard === null) {
    const context = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    hasCard = Boolean(context);
    // The browser keeps only so many contexts.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return hasCard;
}

/** How many pixels of a canvas go to a CSS px. */
export function pixelRatioFor(width: number, height: number): number {
  const pixels = hasGraphicsCard() ? MAX_PIXELS : MAX_PIXELS_FRUGAL;
  return Math.min(
    window.devicePixelRatio,
    2,
    Math.sqrt(pixels / (width * height)),
  );
}
