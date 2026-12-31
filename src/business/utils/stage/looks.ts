import * as THREE from "three";
// A plain copy of a model with a skeleton would still follow the old bones.
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

export type StageLook = "render" | "clay" | "wire";

/** CSS colours of the theme around the stage. */
export type StageColors = {
  clay: string;
  /** The solid that hides the wires behind it. */
  solid: string;
  wire: string;
  grid: string;
  /** The axes on the floor: across, and towards the camera. */
  axisX: string;
  axisY: string;
  /** Marks what is selected, and the buckets at work. */
  accent: string;
  /** Marks what the pointer is over. */
  hint: string;
};

/** What the models wear in the looks that hide their own materials. */
export class LookMaterials {
  readonly clay = new THREE.MeshStandardMaterial({
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  // A drawing, not a photo: its colours stay as the theme has them.
  readonly solid = new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide,
    toneMapped: false,
    // Keeps the wires that lie on the surface in front of it.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  readonly wire = new THREE.MeshBasicMaterial({
    wireframe: true,
    toneMapped: false,
  });

  setColors({ clay, solid, wire }: StageColors) {
    this.clay.color.set(clay);
    this.solid.color.set(solid);
    this.wire.color.set(wire);
  }

  dispose() {
    this.clay.dispose();
    this.solid.dispose();
    this.wire.dispose();
  }
}

/**
 * A model that stands on the floor in the middle, and its copies in the other
 * looks, each made when it is first asked for. The geometry stays shared: it
 * may be on show elsewhere, so nobody frees it here.
 */
export class DressedModel {
  readonly group = new THREE.Group();
  /** Around the model in its own space: the floor is at 0. */
  readonly box: THREE.Box3;
  private readonly materials: LookMaterials;
  private readonly own: THREE.Object3D;
  private readonly looks = new Map<StageLook, THREE.Object3D>();

  constructor(model: THREE.Object3D, materials: LookMaterials) {
    this.materials = materials;
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    this.own = new THREE.Group();
    this.own.add(clone(model));
    this.own.position.set(-center.x, -box.min.y, -center.z);
    this.own.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.castShadow = !part.material.transparent;
      part.receiveShadow = true;
    });
    this.box = box.translate(this.own.position);
    this.looks.set("render", this.own);
    this.group.add(this.own);
  }

  wear(look: StageLook) {
    const dressed = this.looks.get(look) ?? this.sew(look);
    for (const other of this.looks.values()) other.visible = other === dressed;
  }

  /** The same parts, in `material` when there is one. */
  copy(material?: THREE.Material): THREE.Object3D {
    const copy = clone(this.own);
    copy.visible = true;
    copy.traverse((part) => {
      if (material && part instanceof THREE.Mesh) part.material = material;
    });
    return copy;
  }

  private sew(look: StageLook): THREE.Object3D {
    const { clay, solid, wire } = this.materials;
    const dressed = this.copy(look === "clay" ? clay : solid);
    if (look === "wire") {
      const parts: THREE.Mesh[] = [];
      dressed.traverse((part) => {
        if (part instanceof THREE.Mesh) parts.push(part);
      });
      for (const part of parts) part.add(new THREE.Mesh(part.geometry, wire));
    }
    this.looks.set(look, dressed);
    this.group.add(dressed);
    return dressed;
  }
}
