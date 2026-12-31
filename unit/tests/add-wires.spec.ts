import { addWires } from "@/src/business/utils/stage/addWires";
import * as THREE from "three";
import { describe, expect, it } from "../fixtures";

const paint = new THREE.MeshBasicMaterial();
const wire = new THREE.MeshBasicMaterial({ wireframe: true });
/** A cube of one metre around its own middle. */
const cube = () => new THREE.BoxGeometry();

/** What a look from the front meets at this place of the model. */
function lookAt(model: THREE.Object3D, x: number, y: number) {
  model.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(
    new THREE.Vector3(x, y, 50),
    new THREE.Vector3(0, 0, -1),
  );
  const met = ray
    .intersectObject(model)
    .map(({ object }) => (object as THREE.Mesh).material);
  return [met.includes(paint) && "paint", met.includes(wire) && "wires"].filter(
    Boolean,
  );
}

describe("the wires of a model", () => {
  it("lie on a part wherever it stands in the model", () => {
    const leg = new THREE.Mesh(cube(), paint);
    leg.position.set(2, 0, 0);
    leg.scale.set(3, 1, 1);
    const top = new THREE.Mesh(cube(), paint);
    top.position.set(0, 4, 0);
    leg.add(top);
    const model = new THREE.Group().add(leg);

    addWires(model, wire);

    expect(lookAt(model, 3.4, 0)).toEqual(["paint", "wires"]);
    expect(lookAt(model, 3.4, 4)).toEqual(["paint", "wires"]);
    expect(lookAt(model, 7, 0)).toEqual([]);
  });

  it("follow the bones that bend it", () => {
    const geometry = cube();
    const corners = geometry.attributes.position.count;
    const all = (weights: number[]) => Array(corners).fill(weights).flat();
    geometry.setAttribute(
      "skinIndex",
      new THREE.Uint16BufferAttribute(all([0, 0, 0, 0]), 4),
    );
    geometry.setAttribute(
      "skinWeight",
      new THREE.Float32BufferAttribute(all([1, 0, 0, 0]), 4),
    );
    const bone = new THREE.Bone();
    const skin = new THREE.SkinnedMesh(geometry, paint);
    const model = new THREE.Group().add(bone, skin);
    skin.bind(new THREE.Skeleton([bone]));
    bone.position.set(0, 5, 0);

    addWires(model, wire);

    expect(lookAt(model, 0, 5)).toEqual(["paint", "wires"]);
    expect(lookAt(model, 0, 0)).toEqual([]);
  });

  it("lie on each of its copies", () => {
    const row = new THREE.InstancedMesh(cube(), paint, 3);
    for (const index of [0, 1, 2])
      row.setMatrixAt(
        index,
        new THREE.Matrix4().makeTranslation(index * 4, 0, 0),
      );
    const model = new THREE.Group().add(row);

    addWires(model, wire);

    for (const x of [0, 4, 8])
      expect(lookAt(model, x, 0)).toEqual(["paint", "wires"]);
    expect(lookAt(model, 2, 0)).toEqual([]);
  });
});
