import * as THREE from "three";
// A plain copy of a model with a skeleton would still follow the old bones.
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { addWires } from "./addWires";
import { FloorShadow } from "./floorShadow";
import { createGrid } from "./grid";
import { createStudio } from "./studio";

export type StageLook = "render" | "clay" | "wire";

/** CSS colours of the theme around the stage. */
export type StageColors = {
  clay: string;
  /** The solid that hides the wires behind it. */
  solid: string;
  wire: string;
  grid: string;
};

export type StageView = {
  /** Radians around the model, 0 is its front. */
  azimuth: number;
  /** Radians above the floor. */
  elevation: number;
  zoom: number;
};

export type StageSide = "width" | "depth" | "height";

/** One side of the model's box, laid out on the canvas in CSS px. */
export type StageRuler = {
  side: StageSide;
  from: { x: number; y: number };
  to: { x: number; y: number };
};

/** Three-quarter view from the front left, slightly above. */
export const HOME_VIEW: StageView = {
  azimuth: -0.62,
  elevation: 0.3,
  zoom: 1,
};

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.6;
const MIN_ELEVATION = 0.04;
const MAX_ELEVATION = 1.45;

const FOV = 26;
/** How much of the canvas the model takes. */
const FILL = 0.72;
const DEFAULT_COLORS: StageColors = {
  clay: "#cfcac1",
  solid: "#3a3d43",
  wire: "#ff8a4c",
  grid: "#8d9095",
};

export const clampView = ({
  azimuth,
  elevation,
  zoom,
}: StageView): StageView => ({
  azimuth,
  elevation: THREE.MathUtils.clamp(elevation, MIN_ELEVATION, MAX_ELEVATION),
  zoom: THREE.MathUtils.clamp(zoom, MIN_ZOOM, MAX_ZOOM),
});

/** A model under studio light and a camera that orbits it. Draws on demand. */
export class ModelStage {
  private readonly isFrugal: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV);
  private readonly key = new THREE.DirectionalLight("#fff4e6", 2.3);
  private readonly clay = new THREE.MeshStandardMaterial({
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  private readonly solid = new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide,
    // Keeps the wires that lie on the surface in front of it.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  private readonly wire = new THREE.MeshBasicMaterial({ wireframe: true });
  private readonly floorShadow: FloorShadow;
  private readonly grid = createGrid();
  /** The same model, dressed for each look. */
  private readonly looks = new Map<StageLook, THREE.Object3D>();
  private readonly box = new THREE.Box3();
  private readonly aim = { target: new THREE.Vector3(), distance: 1 };
  private readonly canvasSize = { width: 1, height: 1 };
  private view = HOME_VIEW;
  private left: StageLook = "render";
  private right: StageLook = "render";
  private divider = 1;

  /**
   * `isFrugal`: for a processor that does the work of a graphics card. Throws
   * where there is no WebGL.
   */
  constructor(canvas: HTMLCanvasElement, isFrugal = false) {
    this.isFrugal = isFrugal;
    this.floorShadow = new FloorShadow(isFrugal);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isFrugal,
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // The light and the model stand still, only the camera moves.
    this.renderer.shadowMap.autoUpdate = false;

    const studio = createStudio();
    const reflections = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = reflections.fromScene(
      studio.scene,
      isFrugal ? 0 : 0.03,
    ).texture;
    reflections.dispose();
    studio.dispose();

    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.grid.visible = false;
    this.setColors(DEFAULT_COLORS);
    this.scene.add(
      this.floorShadow.plane,
      this.grid,
      this.key,
      this.key.target,
    );
  }

  /** Width, depth and height in the units of the file: metres in a GLB. */
  get size(): Record<StageSide, number> {
    const { x, y, z } = this.box.getSize(new THREE.Vector3());
    return { width: x, depth: z, height: y };
  }

  /** The stage never frees the model: its geometry may be on show elsewhere. */
  show(model: THREE.Object3D) {
    for (const dressed of this.looks.values()) dressed.removeFromParent();
    this.looks.clear();

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group();
    holder.add(clone(model));
    // Wherever the file has it, here it stands on the floor in the middle.
    holder.position.set(-center.x, -box.min.y, -center.z);
    holder.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.castShadow = !part.material.transparent;
      part.receiveShadow = true;
    });
    this.box.copy(box).translate(holder.position);
    this.looks.set("render", holder);
    this.scene.add(holder);

    this.light();
    this.floorShadow.cast(this.renderer, holder, this.box, this.key.position);
    this.renderer.shadowMap.needsUpdate = true;
    this.setLook(this.left);
    this.takeAim();
  }

  setColors({ clay, solid, wire, grid }: StageColors) {
    this.clay.color.set(clay);
    this.solid.color.set(solid);
    this.wire.color.set(wire);
    this.grid.material.uniforms.color.value.set(grid);
  }

  setGrid(isVisible: boolean) {
    this.grid.visible = isVisible;
  }

  /** `left` up to `divider` (0–1 across the canvas), `right` after it. */
  setLook(left: StageLook, right = left, divider = 1) {
    this.left = left;
    this.right = right;
    this.divider = divider;
  }

  /** In CSS px. */
  resize(width: number, height: number, pixelRatio: number) {
    this.canvasSize.width = width;
    this.canvasSize.height = height;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.takeAim();
  }

  look(view: StageView) {
    this.view = view;
    const { azimuth, elevation, zoom } = view;
    const distance = this.aim.distance / zoom;
    this.camera.position
      .set(
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      )
      .multiplyScalar(distance)
      .add(this.aim.target);
    this.camera.near = distance / 100;
    this.camera.far = distance * 10;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(this.aim.target);
    this.camera.updateMatrixWorld();
  }

  render() {
    const { width, height } = this.canvasSize;
    const edge = Math.round(width * this.divider);
    if (this.left === this.right || edge >= width) {
      this.draw(this.left);
      return;
    }
    this.renderer.setScissorTest(true);
    this.renderer.setScissor(0, 0, edge, height);
    this.draw(this.left);
    this.renderer.setScissor(edge, 0, width - edge, height);
    this.draw(this.right);
    this.renderer.setScissorTest(false);
  }

  /** The three sides of the model that face the camera, a step away from it. */
  rulers(): StageRuler[] {
    const { min, max } = this.box;
    const { width, depth, height } = this.size;
    const gap = Math.max(width, depth, height) * 0.06;
    const { x, z } = this.camera.position;
    const side = x > 0 ? 1 : -1;
    const front = z > 0 ? 1 : -1;
    const sideX = side > 0 ? max.x : min.x;
    const frontZ = front > 0 ? max.z : min.z;
    const farX = side > 0 ? min.x - gap : max.x + gap;

    return [
      {
        side: "width",
        from: this.project(min.x, 0, frontZ + gap * front),
        to: this.project(max.x, 0, frontZ + gap * front),
      },
      {
        side: "depth",
        from: this.project(sideX + gap * side, 0, min.z),
        to: this.project(sideX + gap * side, 0, max.z),
      },
      {
        side: "height",
        from: this.project(farX, 0, frontZ),
        to: this.project(farX, max.y, frontZ),
      },
    ];
  }

  /** The model alone as it is seen now, `width` px wide. */
  async picture(width: number, aspect: number): Promise<Blob | null> {
    const before = { ...this.canvasSize, ratio: this.renderer.getPixelRatio() };
    const hadGrid = this.grid.visible;
    const height = Math.round(width / aspect);
    this.grid.visible = false;
    // Rough edges come out smooth in a picture that was drawn twice as big.
    this.resize(width, height, this.isFrugal ? 2 : 1);
    this.draw("render");
    // The canvas has to be read before it is drawn on again.
    const paper = document.createElement("canvas");
    paper.width = width;
    paper.height = height;
    paper
      .getContext("2d")
      ?.drawImage(this.renderer.domElement, 0, 0, width, height);
    const blob = new Promise<Blob | null>((resolve) =>
      paper.toBlob(resolve, "image/webp", 0.9),
    );
    this.grid.visible = hadGrid;
    this.resize(before.width, before.height, before.ratio);
    this.render();
    return blob;
  }

  dispose() {
    this.floorShadow.dispose();
    this.scene.environment?.dispose();
    this.grid.geometry.dispose();
    for (const material of [
      this.grid.material,
      this.clay,
      this.solid,
      this.wire,
    ]) {
      material.dispose();
    }
    this.key.dispose();
    this.renderer.dispose();
    // The browser keeps only so many contexts, and frees them late by itself.
    this.renderer.forceContextLoss();
  }

  private draw(look: StageLook) {
    const shown = this.dress(look);
    for (const dressed of this.looks.values()) {
      dressed.visible = dressed === shown;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private dress(look: StageLook): THREE.Object3D | undefined {
    const dressed = this.looks.get(look);
    const model = this.looks.get("render");
    if (dressed || !model) return dressed;

    const copy = clone(model);
    copy.traverse((part) => {
      if (part instanceof THREE.Mesh)
        part.material = look === "clay" ? this.clay : this.solid;
    });
    if (look === "wire") addWires(copy, this.wire);
    this.looks.set(look, copy);
    this.scene.add(copy);
    return copy;
  }

  private light() {
    const { width, depth, height } = this.size;
    const reach = Math.max(width, depth, height);
    const middle = height / 2;
    this.grid.scale.set(reach * 6, 1, reach * 6);
    // The cells of a floor plan: a quarter of a metre, or the tenth of a lamp.
    this.grid.material.uniforms.cell.value = reach > 1.2 ? 0.25 : reach / 8;
    this.grid.material.uniforms.reach.value = reach * 1.9;

    this.key.target.position.set(0, middle, 0);
    this.key.position.set(-reach * 2, middle + reach * 2.3, reach * 0.95);
    const { camera } = this.key.shadow;
    camera.left = -reach * 1.4;
    camera.right = reach * 1.4;
    camera.top = reach * 1.4;
    camera.bottom = -reach * 1.4;
    camera.near = 0.01 * reach;
    camera.far = reach * 8;
    camera.updateProjectionMatrix();
  }

  /** Finds from where the model's box fills its share of the canvas. */
  private takeAim() {
    if (this.box.isEmpty()) return;
    const { min, max } = this.box;
    const { target } = this.aim;
    const camera = new THREE.PerspectiveCamera(FOV, this.camera.aspect);
    const halfFov = THREE.MathUtils.degToRad(FOV) / 2;
    const corners = [min.x, max.x].flatMap((x) =>
      [min.y, max.y].flatMap((y) =>
        [min.z, max.z].map((z) => new THREE.Vector3(x, y, z)),
      ),
    );
    const { azimuth, elevation } = HOME_VIEW;
    const direction = new THREE.Vector3(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    );
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    this.box.getCenter(target);
    let distance =
      this.box.getSize(new THREE.Vector3()).length() / 2 / Math.sin(halfFov);

    // Perspective moves the corners as the camera does: a few rounds settle it.
    for (let round = 0; round < 4; round += 1) {
      camera.position.copy(target).addScaledVector(direction, distance);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const seen = new THREE.Box3().setFromPoints(
        corners.map((corner) => corner.clone().project(camera)),
      );
      const halfHeight = Math.tan(halfFov) * distance;
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      target
        .addScaledVector(
          right,
          ((seen.max.x + seen.min.x) / 2) * halfHeight * camera.aspect,
        )
        .addScaledVector(up, ((seen.max.y + seen.min.y) / 2) * halfHeight);
      distance *=
        Math.max(seen.max.x - seen.min.x, seen.max.y - seen.min.y) / 2 / FILL;
    }
    this.aim.distance = distance;
    this.look(this.view);
  }

  private project(x: number, y: number, z: number) {
    const seen = new THREE.Vector3(x, y, z).project(this.camera);
    return {
      x: ((seen.x + 1) / 2) * this.canvasSize.width,
      y: ((1 - seen.y) / 2) * this.canvasSize.height,
    };
  }
}
