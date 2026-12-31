export type Cube = {
  /** Its place in the array: to the right and down, to the left and down. */
  col: number;
  row: number;
  /** The middle of its foot, from the middle of the array (px). */
  x: number;
  y: number;
};

/** Half the width of a cube, and its height (px). */
export const CUBE = { half: 11, height: 12 };
/** From one cube to the next one, in cubes. */
const PITCH = 1.34;
const MAX_SIDE = 10;

/**
 * An array of `count` cubes seen from above at an angle, the farthest first, so
 * that each is painted over those behind it: 5 in a row, 25 and 100 in squares.
 */
export function layOutCubes(count: number): Cube[] {
  const side = Math.min(Math.ceil(Math.sqrt(count)), MAX_SIDE);
  const cols = count <= side * 2 ? count : side;
  const rows = Math.ceil(count / cols);
  const step = CUBE.half * PITCH;

  return Array.from({ length: count }, (_, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const right = col - (cols - 1) / 2;
    const left = row - (rows - 1) / 2;
    return {
      col,
      row,
      x: (right - left) * step,
      y: ((right + left) * step) / 2,
    };
  }).sort((a, b) => a.col + a.row - (b.col + b.row));
}
