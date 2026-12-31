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
  const ends: Record<StageAxis, { x: number; y: number; near: number }> = {
    x: { x: cos, y: sin * tilt, near: sin * flat },
    y: { x: -sin, y: cos * tilt, near: cos * flat },
    z: { x: 0, y: -flat, near: tilt },
  };

  for (const [axis, end] of Object.entries(ends)) {
    const x = (end.x * LENGTH).toFixed(1);
    const y = (end.y * LENGTH).toFixed(1);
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
