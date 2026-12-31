import * as THREE from "three";

/**
 * Lays the lines of the triangles over every part. They are the part itself in
 * another material, so they are also where its bones bend it, and on each of
 * its copies.
 */
export function addWires(model: THREE.Object3D, wire: THREE.Material) {
  const parts: THREE.Mesh[] = [];
  model.traverse((part) => {
    if (part instanceof THREE.Mesh) parts.push(part);
  });
  for (const part of parts) {
    const wires = part.clone(false);
    wires.material = wire;
    wires.castShadow = false;
    part.parent?.add(wires);
  }
}
