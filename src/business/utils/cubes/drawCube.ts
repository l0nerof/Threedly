/** The colours of a cube's three sides, as a canvas takes them. */
export type CubePaint = { top: string; left: string; right: string };

export type CubeKind = "plain" | "used" | "hot";

/** `--cube-<kind>-<side>` of the theme around `host`. */
export function cubePaint(host: Element, kind: CubeKind): CubePaint {
  const style = getComputedStyle(host);
  return {
    top: style.getPropertyValue(`--cube-${kind}-top`),
    left: style.getPropertyValue(`--cube-${kind}-left`),
    right: style.getPropertyValue(`--cube-${kind}-right`),
  };
}

type CubeShape = {
  /** The middle of its foot (px). */
  x: number;
  y: number;
  /** Half its width, and its height (px). */
  half: number;
  height: number;
};

/** A cube seen from above at an angle, as in the plans' limits. */
export function drawCube(
  pen: CanvasRenderingContext2D,
  { x, y, half, height }: CubeShape,
  { top, left, right }: CubePaint,
) {
  const tall = half / 2;
  const roof = y - height;
  const side = (color: string, corners: [x: number, y: number][]) => {
    pen.fillStyle = color;
    pen.beginPath();
    for (const [cornerX, cornerY] of corners) pen.lineTo(cornerX, cornerY);
    pen.closePath();
    pen.fill();
  };

  side(left, [
    [x - half, roof],
    [x, roof + tall],
    [x, y + tall],
    [x - half, y],
  ]);
  side(right, [
    [x + half, roof],
    [x, roof + tall],
    [x, y + tall],
    [x + half, y],
  ]);
  side(top, [
    [x, roof - tall],
    [x + half, roof],
    [x, roof + tall],
    [x - half, roof],
  ]);
}
