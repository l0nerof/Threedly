import {
  FloorShadow,
  ShadowPainter,
} from "@/src/business/utils/stage/floorShadow";
import {
  DressedModel,
  type StageColors,
  type StageLook,
} from "@/src/business/utils/stage/looks";
import type { ModelSize } from "@/src/business/utils/stage/measureModel";
import { Studio } from "@/src/business/utils/stage/studio";
import * as THREE from "three";
import { BucketPass } from "./bucketPass";
import type { BucketRun } from "./buckets";
import { LampLight } from "./lampLight";
import { SelectionOutline } from "./selectionOutline";

export type ScenePlace = {
  /** Metres from the middle: to the right, and towards the camera. */
  x: number;
  z: number;
  /** Radians counterclockwise from facing the camera. */
  turn: number;
  /** Metres above the floor. */
  lift: number;
};

export type SceneCamera = {
  /** What it looks at (metres). */
  target: [x: number, y: number, z: number];
  distance: number;
  /** Radians around the target, 0 is the front, and above the floor. */
  azimuth: number;
  elevation: number;
  /** Degrees up and down. */
  fov?: number;
};

/** A part of the canvas (CSS px, from its top left corner). */
export type SceneFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type SceneFacts = ModelSize & { triangles: number };

type Point = { x: number; y: number };

type Piece = {
  model: DressedModel;
  shadow: FloorShadow;
  /** The model in plain white, for the outline and the pointer. */
  silhouette: THREE.Object3D;
  lamp: LampLight | null;
  place: ScenePlace;
  triangles: number;
};

const FOV = 24;
/** Width to height of the picture that a room is composed in. */
export const FRAME_ASPECT = 4 / 3;
const UP = new THREE.Vector3(0, 1, 0);
const SHADOW_SIZE = 512;
const OUTLINE = 2;
/** Around the pointer (px): a lamp's pole is hard to hit. */
const REACHES = [
  [0, 0],
  [5, 0],
  [-5, 0],
  [0, 5],
  [0, -5],
];

function countTriangles(model: THREE.Object3D): number {
  let count = 0;
  model.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const { index, attributes } = part.geometry;
    count += (index?.count ?? attributes.position.count) / 3;
  });
  return count;
}

/** Models that stand in one room, each of which can be picked and moved. */
export class SceneStage {
  private readonly isFrugal: boolean;
  private readonly studio: Studio;
  private readonly painter: ShadowPainter;
  private readonly outline: SelectionOutline;
  private readonly buckets: BucketPass;
  private readonly camera = new THREE.PerspectiveCamera(FOV, FRAME_ASPECT);
  private readonly pieces = new Map<string, Piece>();
  private readonly white = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    side: THREE.DoubleSide,
  });
  private readonly raycaster = new THREE.Raycaster();
  private readonly floor = new THREE.Plane(UP, 0);
  private readonly canvas = { width: 1, height: 1 };
  private frame: SceneFrame = { left: 0, top: 0, width: 1, height: 1 };
  private colors: StageColors | null = null;

  /**
   * `isFrugal`: for a processor that does the work of a graphics card. Throws
   * where there is no WebGL.
   */
  constructor(canvas: HTMLCanvasElement, isFrugal = false) {
    this.isFrugal = isFrugal;
    this.studio = new Studio(canvas, isFrugal);
    const { renderer } = this.studio;
    this.painter = new ShadowPainter(renderer, isFrugal);
    this.outline = new SelectionOutline(renderer, isFrugal);
    this.buckets = new BucketPass(renderer);
    this.studio.setGrid(0.5, 9);
    this.studio.grid.visible = true;
  }

  get triangles(): number {
    let total = 0;
    for (const { triangles } of this.pieces.values()) total += triangles;
    return total;
  }

  /** `reach`: how far from the middle there is something to light (metres). */
  light(reach: number) {
    this.studio.light(new THREE.Vector3(0, 0.4, 0), reach, 2048);
  }

  /**
   * The model is shared: the stage leaves its geometry alone. A lamp lights
   * the room when the theme has a colour for that.
   */
  add(id: string, model: THREE.Object3D, place: ScenePlace, isLamp = false) {
    const { materials, scene } = this.studio;
    const dressed = new DressedModel(model, materials);
    const piece: Piece = {
      model: dressed,
      shadow: new FloorShadow(SHADOW_SIZE),
      silhouette: dressed.copy(this.white),
      lamp: isLamp && !this.isFrugal ? LampLight.of(dressed.group) : null,
      place,
      triangles: countTriangles(model),
    };
    // It is moved with the model, whose own matrix stays as the file has it.
    const holder = new THREE.Group();
    holder.add(piece.silhouette);
    piece.silhouette = holder;
    dressed.group.add(piece.shadow.plane);
    if (piece.lamp) dressed.group.add(piece.lamp.group);
    if (this.colors) piece.lamp?.setColor(this.colors.lamp);
    scene.add(dressed.group);
    this.pieces.set(id, piece);
    this.castShadow(piece);
    this.place(id, place);
  }

  place(id: string, place: ScenePlace) {
    const piece = this.pieces.get(id);
    if (!piece) return;
    const isTurned = piece.place.turn !== place.turn;
    piece.place = place;
    for (const object of [piece.model.group, piece.silhouette]) {
      object.position.set(place.x, place.lift, place.z);
      object.rotation.y = place.turn;
      object.updateMatrixWorld(true);
    }
    if (isTurned) this.castShadow(piece);
    piece.shadow.plane.position.y = 0.001 - place.lift;
    if (piece.lamp) piece.lamp.floor.position.y = 0.002 - place.lift;
    this.studio.renderer.shadowMap.needsUpdate = true;
  }

  setColors(colors: StageColors) {
    this.colors = colors;
    this.studio.setColors(colors);
    for (const { lamp } of this.pieces.values()) lamp?.setColor(colors.lamp);
  }

  /** `frame` is where the room is composed, the floor goes on around it. */
  resize(width: number, height: number, pixelRatio: number, frame: SceneFrame) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.studio.renderer.setPixelRatio(pixelRatio);
    this.studio.renderer.setSize(width, height, false);

    const fitted = Math.min(frame.width, frame.height * FRAME_ASPECT);
    const size = { width: fitted, height: fitted / FRAME_ASPECT };
    this.frame = {
      ...size,
      left: frame.left + (frame.width - size.width) / 2,
      top: frame.top + (frame.height - size.height) / 2,
    };
    this.camera.setViewOffset(
      size.width,
      size.height,
      -this.frame.left,
      -this.frame.top,
      width,
      height,
    );
  }

  look({ target, distance, azimuth, elevation, fov = FOV }: SceneCamera) {
    this.camera.fov = fov;
    const middle = new THREE.Vector3(...target);
    this.camera.position
      .set(
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      )
      .multiplyScalar(distance)
      .add(middle);
    this.camera.near = distance / 50;
    this.camera.far = distance * 8;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(middle);
    this.camera.updateMatrixWorld();
  }

  /**
   * Draws the room in `look`. While buckets run, what they have not come to is
   * still in the look `before`.
   */
  render(look: StageLook, buckets?: { run: BucketRun; before: StageLook }) {
    if (buckets) {
      this.buckets.draw({
        run: buckets.run,
        frame: this.frame,
        canvas: this.canvas,
        color: this.colors?.accent ?? "",
        before: () => this.draw(buckets.before),
        after: () => this.draw(look),
      });
    } else {
      this.draw(look);
    }
  }

  /** The room without its floor, as big as the canvas is. */
  picture(look: StageLook): Promise<Blob | null> {
    this.studio.grid.visible = false;
    this.draw(look);
    // The canvas has to be read before it is drawn on again.
    const blob = new Promise<Blob | null>((resolve) =>
      this.studio.renderer.domElement.toBlob(resolve, "image/png"),
    );
    this.studio.grid.visible = true;
    return blob;
  }

  /** Over what is drawn already: a line around the piece. */
  mark(id: string, color: "accent" | "hint") {
    const piece = this.pieces.get(id);
    if (!piece || !this.colors) return;
    this.outline.draw(
      piece.silhouette,
      this.camera,
      this.colors[color],
      OUTLINE,
    );
  }

  /** The piece under a point of the canvas. */
  pick({ x, y }: Point): string | null {
    for (const [dx, dy] of REACHES) {
      this.aim({ x: x + dx, y: y + dy });
      const hits = [...this.pieces].flatMap(([id, { silhouette }]) =>
        this.raycaster
          .intersectObject(silhouette, true)
          .slice(0, 1)
          .map(({ distance }) => ({ id, distance })),
      );
      hits.sort((a, b) => a.distance - b.distance);
      if (hits.length > 0) return hits[0].id;
    }
    return null;
  }

  /** The point of the floor under a point of the canvas (metres). */
  floorAt(point: Point): { x: number; z: number } | null {
    this.aim(point);
    const hit = this.raycaster.ray.intersectPlane(
      this.floor,
      new THREE.Vector3(),
    );
    return hit && { x: hit.x, z: hit.z };
  }

  /** The middle of the top of a piece on the canvas (CSS px). */
  topOf(id: string): Point | null {
    const piece = this.pieces.get(id);
    if (!piece) return null;
    const { x, z, lift } = piece.place;
    const seen = new THREE.Vector3(x, piece.model.box.max.y + lift, z).project(
      this.camera,
    );
    return {
      x: ((seen.x + 1) / 2) * this.canvas.width,
      y: ((1 - seen.y) / 2) * this.canvas.height,
    };
  }

  /** How big a piece is (metres), and how many triangles it has. */
  factsOf(id: string): SceneFacts | null {
    const piece = this.pieces.get(id);
    if (!piece) return null;
    const { x, y, z } = piece.model.box.getSize(new THREE.Vector3());
    return { width: x, depth: z, height: y, triangles: piece.triangles };
  }

  dispose() {
    for (const { lamp, shadow } of this.pieces.values()) {
      shadow.dispose();
      lamp?.dispose();
    }
    this.painter.dispose();
    this.outline.dispose();
    this.buckets.dispose();
    this.white.dispose();
    this.studio.dispose();
  }

  private draw(look: StageLook) {
    for (const { lamp, model, shadow } of this.pieces.values()) {
      model.wear(look);
      // Wires are all there is before the light is counted.
      shadow.plane.visible = look !== "wire";
      if (lamp) lamp.floor.visible = look !== "wire";
    }
    this.studio.renderer.render(this.studio.scene, this.camera);
  }

  /** The light comes from the same side however the piece is turned. */
  private castShadow({ model, place, shadow }: Piece) {
    const { key } = this.studio;
    const light = key.position
      .clone()
      .sub(key.target.position)
      .applyAxisAngle(UP, -place.turn);
    shadow.cast(this.painter, model, light);
  }

  private aim({ x, y }: Point) {
    this.raycaster.setFromCamera(
      new THREE.Vector2(
        (x / this.canvas.width) * 2 - 1,
        1 - (y / this.canvas.height) * 2,
      ),
      this.camera,
    );
  }
}
