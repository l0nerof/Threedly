import * as THREE from "three";

export type ModelSize = { width: number; depth: number; height: number };

/** How big a model is (metres). */
export function measureModel(model: THREE.Object3D): ModelSize {
  const { x, y, z } = new THREE.Box3()
    .setFromObject(model)
    .getSize(new THREE.Vector3());
  return { width: x, depth: z, height: y };
}
