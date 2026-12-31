/** The figures' WebGL, which jsdom lacks: it only notes what it had to draw. */
export class FakeTurntable {
  static made: FakeTurntable[] = [];
  static isSupported = true;

  readonly shown: string[] = [];
  readonly frames: { angle: number; squash: number }[] = [];
  readonly sizes: [number, number, number][] = [];
  readonly isFrugal: boolean;
  isDisposed = false;

  constructor(_canvas: HTMLCanvasElement, { isFrugal = false } = {}) {
    if (!FakeTurntable.isSupported) throw new Error("No WebGL");
    this.isFrugal = isFrugal;
    FakeTurntable.made.push(this);
  }

  static reset() {
    FakeTurntable.made = [];
    FakeTurntable.isSupported = true;
  }

  get angle() {
    return this.frames.at(-1)?.angle ?? 0;
  }

  show(figure: string, color: string) {
    this.shown.push(`${figure} ${color}`);
  }

  resize(...size: [number, number, number]) {
    this.sizes.push(size);
  }

  render(angle: number, squash: number) {
    this.frames.push({ angle, squash });
  }

  dispose() {
    this.isDisposed = true;
  }
}
