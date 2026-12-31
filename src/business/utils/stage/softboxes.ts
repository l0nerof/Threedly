import * as THREE from "three";

type Panel = {
  position: [number, number, number];
  size: [number, number];
  /** How many times brighter than white paper. */
  light: number;
  color?: string;
};

/** Softboxes around the model: metal and gloss show them as their highlights. */
const PANELS: Panel[] = [
  { position: [-2, 9, 0], size: [8, 6], light: 7, color: "#fffaf2" },
  { position: [-10, 5, 1], size: [4, 7], light: 5, color: "#fff3e2" },
  { position: [9, 4, -2], size: [1.6, 9], light: 6, color: "#e6eeff" },
  { position: [4, 2, 10], size: [7, 3], light: 0.8 },
  { position: [-3, 4, -10], size: [3, 8], light: 4, color: "#eaf0ff" },
];

/** A dim room with softboxes, for the reflections and the light from around. */
export function createSoftboxes(): {
  scene: THREE.Scene;
  dispose: () => void;
} {
  const scene = new THREE.Scene();
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(24, 20, 24),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff").multiplyScalar(0.2),
      side: THREE.BackSide,
    }),
  );
  scene.add(walls);

  const panels = PANELS.map(({ position, size, light, color = "#ffffff" }) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(light),
        side: THREE.DoubleSide,
      }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
    return panel;
  });

  return {
    scene,
    dispose: () => {
      for (const { geometry, material } of [walls, ...panels]) {
        geometry.dispose();
        material.dispose();
      }
    },
  };
}
