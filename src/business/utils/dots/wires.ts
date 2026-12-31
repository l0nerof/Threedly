export type Point = { x: number; y: number };

/** A wire between two nodes: it leaves and arrives along the horizontal. */
export type Wire = { from: Point; to: Point };

/** How far a wire goes straight before it bends, at the least (px). */
const STUB = 28;

/** The two points that the bend of the wire is drawn with. */
export function wireHandles({ from, to }: Wire): [Point, Point] {
  const reach = Math.max(Math.abs(to.x - from.x) / 2, STUB);
  return [
    { x: from.x + reach, y: from.y },
    { x: to.x - reach, y: to.y },
  ];
}

/** The point at a share of the wire's way, from 0 to 1. */
export function pointOnWire(wire: Wire, share: number): Point {
  const [out, into] = wireHandles(wire);
  const rest = 1 - share;
  const mix = (axis: "x" | "y") =>
    rest ** 3 * wire.from[axis] +
    3 * rest ** 2 * share * out[axis] +
    3 * rest * share ** 2 * into[axis] +
    share ** 3 * wire.to[axis];
  return { x: mix("x"), y: mix("y") };
}
