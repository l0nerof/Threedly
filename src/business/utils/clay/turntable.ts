import type { ClayFigure } from "@/src/business/constants/clay";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildFigure } from "./figures";

/** What the still pictures are taken in, and what always fits into a canvas. */
export type Frame = {
  aspect: number;
  /** How much of the frame the figure fills, 0–1. */
  fill: number;
};

/** The hero's: a canvas of any shape shows it as `object-contain` would. */
export const HERO_FRAME: Frame = { aspect: 4 / 3, fill: 0.66 };

type TurntableOptions = {
  frame?: Frame;
  /** For a processor that does the work of a graphics card. */
  isFrugal?: boolean;
};

const FOV = 26;
/** Three-quarter view from the front left, slightly above. */
const AZIMUTH = -0.62;
const ELEVATION = 0.3;

/** A soft dark spot under what touches the floor. */
function contactShadow() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const middle = size / 2;
    const gradient = context.createRadialGradient(
      middle,
      middle,
      0,
      middle,
      middle,
      middle,
    );
    gradient.addColorStop(0, "rgb(0 0 0 / 0.55)");
    gradient.addColorStop(0.45, "rgb(0 0 0 / 0.22)");
    gradient.addColorStop(1, "rgb(0 0 0 / 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** A clay figure under studio light, turned on the spot. Draws on demand. */
export class Turntable {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV);
  private readonly frame: Frame;
  private readonly light = new THREE.DirectionalLight("#ffffff", 2.1);
  private readonly clay = new THREE.MeshStandardMaterial({
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  private readonly contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: contactShadow(),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.55,
    }),
  );
  private readonly ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.26 }),
  );
  /** Turns and squashes the figure together with its contact shadow. */
  private readonly plate = new THREE.Group();
  private figure: THREE.Group | null = null;

  /** Throws where there is no WebGL. */
  constructor(
    canvas: HTMLCanvasElement,
    { frame = HERO_FRAME, isFrugal = false }: TurntableOptions = {},
  ) {
    this.frame = frame;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isFrugal,
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const studio = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = studio.fromScene(
      room,
      isFrugal ? 0 : 0.04,
    ).texture;
    this.scene.environmentIntensity = 0.8;
    room.dispose();
    studio.dispose();

    this.light.castShadow = true;
    // Drawn anew for every frame, as the figure turns and the light does not.
    this.light.shadow.mapSize.setScalar(isFrugal ? 512 : 1024);
    this.light.shadow.bias = -0.0004;
    this.light.shadow.normalBias = 0.02;
    this.ground.receiveShadow = true;

    this.plate.add(this.contact);
    this.scene.add(this.plate, this.ground, this.light, this.light.target);
  }

  show(figure: ClayFigure, color: string) {
    this.clearFigure();
    this.clay.color.set(color);
    this.figure = buildFigure(figure, this.clay);
    this.plate.rotation.y = 0;
    this.plate.scale.setScalar(1);
    this.plate.add(this.figure);
    this.scene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(this.figure);
    this.layShadows(this.figure, box);
    this.aim(box);
  }

  /** In CSS px. */
  resize(width: number, height: number, pixelRatio: number) {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // A canvas narrower than the frame sees more above and below it.
    const zoomOut = Math.max(this.frame.aspect / this.camera.aspect, 1);
    const halfFov = THREE.MathUtils.degToRad(FOV) / 2;
    this.camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(halfFov) * zoomOut),
    );
    this.camera.updateProjectionMatrix();
  }

  /** `angle` in radians; `squash` above 0 flattens the figure, below stretches. */
  render(angle = 0, squash = 0) {
    this.plate.rotation.y = angle;
    this.plate.scale.set(1 + squash * 0.45, 1 - squash, 1 + squash * 0.45);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.clearFigure();
    this.clay.dispose();
    this.scene.environment?.dispose();
    this.contact.material.map?.dispose();
    for (const { geometry, material } of [this.contact, this.ground]) {
      geometry.dispose();
      material.dispose();
    }
    this.light.dispose();
    this.renderer.dispose();
    // The browser keeps only so many contexts, and frees them late by itself.
    this.renderer.forceContextLoss();
  }

  private clearFigure() {
    this.figure?.traverse((part) => {
      if (part instanceof THREE.Mesh) part.geometry.dispose();
    });
    this.figure?.removeFromParent();
    this.figure = null;
  }

  private layShadows(figure: THREE.Group, box: THREE.Box3) {
    const size = box.getSize(new THREE.Vector3());
    const reach = Math.max(size.x, size.y, size.z);

    // The contact shadow lies only under what stands on the floor.
    const foot = new THREE.Box3();
    figure.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const partBox = new THREE.Box3().setFromObject(part);
      if (partBox.min.y < Math.max(0.03, size.y * 0.06)) foot.union(partBox);
    });
    const footSize = foot.getSize(new THREE.Vector3());
    const footCenter = foot.getCenter(new THREE.Vector3());
    this.contact.scale.set(footSize.x * 1.35, 1, footSize.z * 1.35);
    this.contact.position.set(footCenter.x, 0.0015, footCenter.z);

    this.ground.scale.set(reach * 8, 1, reach * 8);
    this.light.target.position.set(0, size.y / 2, 0);
    this.light.position.set(
      -reach * 1.1,
      size.y / 2 + reach * 2.4,
      reach * 1.5,
    );
    const { camera } = this.light.shadow;
    camera.left = -reach * 1.4;
    camera.right = reach * 1.4;
    camera.top = reach * 1.4;
    camera.bottom = -reach * 1.4;
    camera.near = 0.01;
    camera.far = reach * 8;
    camera.updateProjectionMatrix();
  }

  /** Points the camera so that the figure's box fills its share of the frame. */
  private aim(box: THREE.Box3) {
    const camera = new THREE.PerspectiveCamera(FOV, this.frame.aspect);
    const halfFov = THREE.MathUtils.degToRad(FOV) / 2;
    const corners = [box.min.x, box.max.x].flatMap((x) =>
      [box.min.y, box.max.y].flatMap((y) =>
        [box.min.z, box.max.z].map((z) => new THREE.Vector3(x, y, z)),
      ),
    );
    const direction = new THREE.Vector3(
      Math.sin(AZIMUTH) * Math.cos(ELEVATION),
      Math.sin(ELEVATION),
      Math.cos(AZIMUTH) * Math.cos(ELEVATION),
    );
    const target = box.getCenter(new THREE.Vector3());
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    let distance =
      box.getSize(new THREE.Vector3()).length() / 2 / Math.sin(halfFov);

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
          ((seen.max.x + seen.min.x) / 2) * halfHeight * this.frame.aspect,
        )
        .addScaledVector(up, ((seen.max.y + seen.min.y) / 2) * halfHeight);
      distance *=
        Math.max(seen.max.x - seen.min.x, seen.max.y - seen.min.y) /
        2 /
        this.frame.fill;
    }

    this.camera.position.copy(target).addScaledVector(direction, distance);
    this.camera.lookAt(target);
    this.camera.near = distance / 100;
    this.camera.far = distance * 10;
    this.camera.updateProjectionMatrix();
  }
}
