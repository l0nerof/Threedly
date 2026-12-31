import type {
  SceneCamera,
  SceneFacts,
  SceneFrame,
  ScenePlace,
} from "@/src/business/utils/scene/sceneStage";
import type { StageColors, StageLook } from "@/src/business/utils/stage/looks";
import type { Object3D } from "three";

type Point = { x: number; y: number };

/** The middle of the room on the fake screen, and how big a metre is (px). */
const MIDDLE = { x: 400, y: 300 };
const METRE = 100;

/** Every piece is this wide and deep (metres). */
const PIECE = 0.6;

/** A room's WebGL, which jsdom lacks. The floor is seen straight from above. */
export class FakeSceneStage {
  static made: FakeSceneStage[] = [];
  static isSupported = true;

  readonly canvas: HTMLCanvasElement;
  readonly isFrugal: boolean;
  readonly ratios: number[] = [];
  readonly models = new Map<string, string>();
  readonly places = new Map<string, ScenePlace>();
  /** What was drawn: the look, and the one that it takes the place of. */
  readonly pictures: { look: StageLook; before?: StageLook }[] = [];
  /** Marked in the last picture. */
  marks: Record<string, "accent" | "hint"> = {};
  camera?: SceneCamera;
  colors?: StageColors;
  frame?: SceneFrame;
  isDisposed = false;

  constructor(canvas: HTMLCanvasElement, isFrugal = false) {
    if (!FakeSceneStage.isSupported) throw new Error("No WebGL");
    this.canvas = canvas;
    this.isFrugal = isFrugal;
    FakeSceneStage.made.push(this);
  }

  static reset() {
    FakeSceneStage.made = [];
    FakeSceneStage.isSupported = true;
  }

  static get last() {
    const last = FakeSceneStage.made.at(-1);
    if (!last) throw new Error("No stage was made");
    return last;
  }

  /** Where a point of the floor is on the screen. */
  static at(x: number, z: number) {
    return { clientX: MIDDLE.x + x * METRE, clientY: MIDDLE.y + z * METRE };
  }

  placeOf(id: string) {
    const place = this.places.get(id);
    if (!place) throw new Error(`There is no ${id} in the room`);
    return place;
  }

  light() {}

  add(id: string, model: Object3D, place: ScenePlace) {
    this.models.set(id, model.name);
    this.places.set(id, place);
  }

  place(id: string, place: ScenePlace) {
    this.places.set(id, place);
  }

  setColors(colors: StageColors) {
    this.colors = colors;
  }

  resize(_w: number, _h: number, ratio: number, frame: SceneFrame) {
    this.ratios.push(ratio);
    this.frame = frame;
  }

  look(camera: SceneCamera) {
    this.camera = camera;
  }

  render(look: StageLook, buckets?: { before: StageLook }) {
    this.marks = {};
    this.pictures.push({ look, ...(buckets && { before: buckets.before }) });
  }

  mark(id: string, color: "accent" | "hint") {
    this.marks[id] = color;
  }

  pick(point: Point): string | null {
    const floor = this.floorAt(point);
    const found = [...this.places].find(
      ([, { x, z }]) =>
        Math.abs(x - floor.x) < PIECE / 2 && Math.abs(z - floor.z) < PIECE / 2,
    );
    return found?.[0] ?? null;
  }

  floorAt({ x, y }: Point) {
    return { x: (x - MIDDLE.x) / METRE, z: (y - MIDDLE.y) / METRE };
  }

  topOf(id: string): Point {
    const { x, z } = this.placeOf(id);
    return { x: MIDDLE.x + x * METRE, y: MIDDLE.y + z * METRE };
  }

  factsOf(id: string): SceneFacts | null {
    return this.places.has(id)
      ? { width: 2.53, depth: 1.387, height: 0.742, triangles: 48_200 }
      : null;
  }

  dispose() {
    this.isDisposed = true;
  }
}
