import * as THREE from "three";
import { createGrid } from "./grid";
import { LookMaterials, type StageColors } from "./looks";
import { createSoftboxes } from "./softboxes";

/** Where the key light is from the middle of what it lights, in its reach. */
const KEY_LIGHT = new THREE.Vector3(-2, 2.3, 0.95);

const DEFAULT_COLORS: StageColors = {
  clay: "#cfcac1",
  solid: "#3a3d43",
  wire: "#ff8a4c",
  grid: "#8d9095",
  axisX: "#f0666b",
  axisY: "#63c386",
  accent: "#ff7a3d",
  hint: "#ecebe6",
  lamp: "#000000",
};

/** A canvas, the light of a photo studio and a floor with a grid. */
export class Studio {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly key = new THREE.DirectionalLight("#fff4e6", 2.3);
  readonly grid = createGrid();
  readonly materials = new LookMaterials();

  /**
   * `isFrugal`: for a processor that does the work of a graphics card. Throws
   * where there is no WebGL.
   */
  constructor(canvas: HTMLCanvasElement, isFrugal = false) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isFrugal,
      // Buckets mark there where they have been.
      stencil: true,
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Only the camera moves. Who moves a model asks for new shadows.
    this.renderer.shadowMap.autoUpdate = false;

    const softboxes = createSoftboxes();
    const reflections = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = reflections.fromScene(
      softboxes.scene,
      isFrugal ? 0 : 0.03,
    ).texture;
    reflections.dispose();
    softboxes.dispose();

    this.key.castShadow = true;
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.grid.visible = false;
    this.setColors(DEFAULT_COLORS);
    this.scene.add(this.grid, this.key, this.key.target);
  }

  setColors(colors: StageColors) {
    this.materials.setColors(colors);
    const { axisX, axisY, color } = this.grid.material.uniforms;
    color.value.set(colors.grid);
    axisX.value.set(colors.axisX);
    axisY.value.set(colors.axisY);
  }

  /** Aims the key light at what stands around `middle`, `reach` big. */
  light(middle: THREE.Vector3, reach: number, shadowSize = 1024) {
    this.key.target.position.copy(middle);
    this.key.position.copy(KEY_LIGHT).multiplyScalar(reach).add(middle);
    const { camera, mapSize } = this.key.shadow;
    mapSize.set(shadowSize, shadowSize);
    camera.left = -reach * 1.4;
    camera.right = reach * 1.4;
    camera.top = reach * 1.4;
    camera.bottom = -reach * 1.4;
    camera.near = 0.01 * reach;
    camera.far = reach * 8;
    camera.updateProjectionMatrix();
  }

  /** `cell`: the side of the smallest square; the lines end at `reach`. */
  setGrid(cell: number, reach: number) {
    this.grid.scale.set(reach * 3, 1, reach * 3);
    this.grid.material.uniforms.cell.value = cell;
    this.grid.material.uniforms.reach.value = reach;
  }

  dispose() {
    this.scene.environment?.dispose();
    this.grid.geometry.dispose();
    this.grid.material.dispose();
    this.materials.dispose();
    this.key.dispose();
    this.renderer.dispose();
    // The browser keeps only so many contexts, and frees them late by itself.
    this.renderer.forceContextLoss();
  }
}
