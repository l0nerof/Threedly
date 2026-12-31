import type { StageColors, StageLook } from "@/src/business/utils/stage/looks";
import type {
  StageRuler,
  StageSide,
  StageView,
} from "@/src/business/utils/stage/modelStage";
import type { Object3D } from "three";

/** Every model on a fake stage is this sofa (metres). */
const SOFA = { width: 2.53, depth: 1.387, height: 0.742 };

/** The models' WebGL, which jsdom lacks: it only notes what it had to draw. */
export class FakeModelStage {
  static made: FakeModelStage[] = [];
  static isSupported = true;
  /** Whether a picture of the canvas comes out. */
  static hasPictures = true;

  readonly shown: string[] = [];
  readonly views: StageView[] = [];
  /** The look on the left, the one on the right and the line between them. */
  readonly looks: [StageLook, StageLook, number][] = [];
  readonly sizes: [number, number, number][] = [];
  readonly canvas: HTMLCanvasElement;
  readonly isFrugal: boolean;
  colors?: StageColors;
  frames = 0;
  hasGrid = false;
  isDisposed = false;

  constructor(canvas: HTMLCanvasElement, isFrugal = false) {
    if (!FakeModelStage.isSupported) throw new Error("No WebGL");
    this.canvas = canvas;
    this.isFrugal = isFrugal;
    FakeModelStage.made.push(this);
  }

  static reset() {
    // The covers of a page share a stage for good: only a lost one goes away.
    for (const { canvas } of FakeModelStage.made)
      canvas.dispatchEvent(new Event("webglcontextlost"));
    FakeModelStage.made = [];
    FakeModelStage.isSupported = true;
    FakeModelStage.hasPictures = true;
  }

  /** The ones that still hold a canvas. */
  static get open() {
    return FakeModelStage.made.filter(({ isDisposed }) => !isDisposed);
  }

  static get last() {
    const last = FakeModelStage.made.at(-1);
    if (!last) throw new Error("No stage was made");
    return last;
  }

  get view() {
    const view = this.views.at(-1);
    if (!view) throw new Error("Nothing was looked at");
    return view;
  }

  get size(): Record<StageSide, number> {
    return SOFA;
  }

  show(model: Object3D) {
    this.shown.push(model.name);
  }

  setColors(colors: StageColors) {
    this.colors = colors;
  }

  setGrid(isVisible: boolean) {
    this.hasGrid = isVisible;
  }

  setLook(left: StageLook, right = left, divider = 1) {
    this.looks.push([left, right, divider]);
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.sizes.push([width, height, pixelRatio]);
  }

  look(view: StageView) {
    this.views.push(view);
  }

  render() {
    this.frames += 1;
  }

  rulers(): StageRuler[] {
    return [
      { side: "width", from: { x: 100, y: 500 }, to: { x: 500, y: 540 } },
      { side: "depth", from: { x: 500, y: 540 }, to: { x: 700, y: 480 } },
      { side: "height", from: { x: 80, y: 500 }, to: { x: 80, y: 200 } },
    ];
  }

  async picture(width: number, aspect: number) {
    if (!FakeModelStage.hasPictures) return null;
    return new Blob([`${width}x${width / aspect}`], { type: "image/webp" });
  }

  dispose() {
    this.isDisposed = true;
  }
}

/** A real, if empty, glTF file: its scene has the name. */
export function gltfFile(name: string) {
  return JSON.stringify({
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ name, nodes: [0] }],
    nodes: [{}],
  });
}
