import type { StageView } from "./modelStage";

/** As in a 3D editor: X goes across, Y towards the front and Z up. */
export type StageAxis = "x" | "y" | "z";

/** Where the camera looks along each axis from. */
export const AXIS_VIEWS: Record<
  StageAxis,
  Pick<StageView, "azimuth" | "elevation">
> = {
  x: { azimuth: Math.PI / 2, elevation: 0 },
  y: { azimuth: 0, elevation: 0 },
  z: { azimuth: 0, elevation: Math.PI / 2 },
};

/** From the middle to the end of an axis that is seen from the side (px). */
const LENGTH = 26;

/** Just over a button's width (px): closer than that, one covers another. */
const APART = 25;

type End = { x: number; y: number; near: number };

/** Moves two ends away from each other until both can be pressed. */
function keepApart(a: End, b: End) {
  // Across or down, whichever is more: the boxes of the buttons are square.
  const distance = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  if (distance >= APART) return;
  // Right behind one another: the nearer one goes down, as on a floor.
  const isBehind = distance < 0.1;
  const x = isBehind ? 0 : (b.x - a.x) / distance;
  const y = isBehind ? Math.sign(b.near - a.near) : (b.y - a.y) / distance;
  const push = (APART - distance) / 2;
  a.x -= x * push;
  a.y -= y * push;
  b.x += x * push;
  b.y += y * push;
}

/**
 * Turns the axes inside `root` the way the camera sees them. The line and the
 * button of an axis carry its name in `data-axis`.
 */
export function placeAxes(
  root: HTMLElement,
  { azimuth, elevation }: StageView,
) {
  const sin = Math.sin(azimuth);
  const cos = Math.cos(azimuth);
  const tilt = Math.sin(elevation);
  const flat = Math.cos(elevation);
  const ends: Record<StageAxis, End> = {
    x: { x: cos * LENGTH, y: sin * tilt * LENGTH, near: sin * flat },
    y: { x: -sin * LENGTH, y: cos * tilt * LENGTH, near: cos * flat },
    z: { x: 0, y: -flat * LENGTH, near: tilt },
  };
  // One pair that parts can meet the third end, so it takes a few rounds.
  for (let round = 0; round < 6; round += 1) {
    keepApart(ends.x, ends.y);
    keepApart(ends.y, ends.z);
    keepApart(ends.x, ends.z);
  }

  for (const [axis, end] of Object.entries(ends)) {
    const x = end.x.toFixed(1);
    const y = end.y.toFixed(1);
    const line = root.querySelector(`line[data-axis="${axis}"]`);
    line?.setAttribute("x2", x);
    line?.setAttribute("y2", y);
    const button = root.querySelector<HTMLElement>(
      `button[data-axis="${axis}"]`,
    );
    if (!button) continue;
    button.style.transform = `translate(${x}px, ${y}px)`;
    // The nearest one is on top.
    button.style.zIndex = String(Math.round((end.near + 1) * 10));
  }
}
