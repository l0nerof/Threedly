import { LampLight } from "@/src/business/utils/scene/lampLight";
import * as THREE from "three";
import { describe, expect, it } from "vitest";

/** A box of `size` metres in the middle of its own space. */
function box(size: number, emissive = "#000000") {
  return new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size),
    new THREE.MeshStandardMaterial({ emissive }),
  );
}

/** A pole with an arm: the bulb hangs aside, in parts of another scale. */
function floorLamp(glow: string) {
  const pole = box(0.1);
  const bulb = box(10, glow);
  bulb.position.set(0, -20, 0);
  const shade = new THREE.Group();
  shade.scale.setScalar(0.01);
  shade.position.set(0.8, 1.7, -0.3);
  shade.add(bulb);
  return new THREE.Group().add(pole, shade);
}

describe("LampLight", () => {
  it("shines from the bulb straight down", () => {
    const lamp = LampLight.of(floorLamp("#ffdd88"));

    const light = lamp?.group.getObjectByProperty("isSpotLight", true) as
      | THREE.SpotLight
      | undefined;
    expect(light?.position.toArray().map((value) => +value.toFixed(3))).toEqual(
      [0.8, 1.5, -0.3],
    );
    expect(light?.target.position.toArray()).toEqual([
      expect.closeTo(0.8),
      0,
      expect.closeTo(-0.3),
    ]);
  });

  it("is not there when nothing in the model glows", () => {
    expect(LampLight.of(floorLamp("#000000"))).toBeNull();
  });
});
