export type Cell = { col: number; row: number };

/** Seconds that a whole picture takes, whatever the number of its cells. */
const DURATION = 1.5;
/** Cells rendered at the same time. */
const WORKERS = 7;
/** The second factor of the common GLSL hash: spreads the sines apart. */
const HASH = 43758.5453;

/** 0–1, always the same for the same cell. */
const noise = (index: number) => {
  const value = Math.sin((index + 1) * 12.9898) * HASH;
  return value - Math.floor(value);
};

/** Every cell of the picture, round and round from the middle outwards. */
export function spiral(cols: number, rows: number): Cell[] {
  const cells: Cell[] = [];
  let col = Math.floor((cols - 1) / 2);
  let row = Math.floor((rows - 1) / 2);
  let step = { col: 1, row: 0 };
  let side = 1;

  while (cells.length < cols * rows) {
    // Two sides of each length: 1, 1, 2, 2, 3, 3…
    for (let turn = 0; turn < 2; turn += 1) {
      for (let walked = 0; walked < side; walked += 1) {
        if (col >= 0 && col < cols && row >= 0 && row < rows) {
          cells.push({ col, row });
        }
        col += step.col;
        row += step.row;
      }
      step = { col: -step.row, row: step.col };
    }
    side += 1;
  }
  return cells;
}

/**
 * A picture that is rendered the way V-Ray does it: a few workers take square
 * after square, each square in its own time.
 */
export class BucketRun {
  readonly cols: number;
  readonly rows: number;
  /** In the order in which they were finished. */
  readonly rendered: Cell[] = [];
  private readonly queue: Cell[];
  private readonly pace: number;
  private taken = 0;
  private work: { cell: Cell; left: number }[] = [];

  constructor(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    this.queue = spiral(cols, rows);
    this.pace = (DURATION * WORKERS) / this.queue.length;
    this.hire();
  }

  /** The cells that the workers are at now. */
  get working(): Cell[] {
    return this.work.map(({ cell }) => cell);
  }

  get isDone(): boolean {
    return this.rendered.length === this.queue.length;
  }

  advance(dt: number) {
    for (const job of this.work) job.left -= dt;
    // A long frame may finish several cells of the same worker.
    while (this.work.some(({ left }) => left <= 0)) {
      const done = this.work.filter(({ left }) => left <= 0);
      this.work = this.work.filter(({ left }) => left > 0);
      for (const { cell } of done) this.rendered.push(cell);
      this.hire(done.map(({ left }) => left));
    }
  }

  /** `late`: how long ago each free worker finished the last cell. */
  private hire(late: number[] = []) {
    while (this.work.length < WORKERS && this.taken < this.queue.length) {
      this.work.push({
        cell: this.queue[this.taken],
        left:
          this.pace * (0.5 + noise(this.taken)) + (late[this.work.length] ?? 0),
      });
      this.taken += 1;
    }
  }
}
