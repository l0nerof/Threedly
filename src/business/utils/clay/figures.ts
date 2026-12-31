import type { ClayFigure } from "@/src/business/constants/clay";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Furniture sculpted out of rounded blocks, cylinders and a few turned and
// rolled shapes. All sizes are in metres.

type Vector = [x: number, y: number, z: number];

function lump(
  geometry: THREE.BufferGeometry,
  position: Vector,
  rotation: Vector = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return mesh;
}

function block(
  size: Vector,
  radius: number,
  position: Vector,
  rotation?: Vector,
) {
  return lump(new RoundedBoxGeometry(...size, 3, radius), position, rotation);
}

function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: Vector,
  rotation?: Vector,
  isOpen = false,
) {
  return lump(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 40, 1, isOpen),
    position,
    rotation,
  );
}

function ball(radius: number, position: Vector) {
  return lump(new THREE.SphereGeometry(radius, 40, 24), position);
}

/** Four of them, on the corners of a rectangle. */
function corners(
  width: number,
  depth: number,
  leg: (x: number, z: number) => THREE.Mesh,
) {
  return [-1, 1].flatMap((x) =>
    [-1, 1].map((z) => leg((x * width) / 2, (z * depth) / 2)),
  );
}

type Sofa = {
  width: number;
  depth: number;
  height: number;
  seats: number;
  seatHeight: number;
  cushionHeight: number;
  armWidth: number;
  armHeight: number;
  backThickness: number;
  radius: number;
  hasBackCushions?: boolean;
};

function sofa({
  width,
  depth,
  height,
  seats,
  seatHeight,
  cushionHeight,
  armWidth,
  armHeight,
  backThickness,
  radius,
  hasBackCushions = false,
}: Sofa) {
  const baseHeight = seatHeight - cushionHeight;
  const innerWidth = width - 2 * armWidth;
  const seatWidth = innerWidth / seats;
  const seatDepth = depth - backThickness - 0.02;
  const back = -depth / 2 + backThickness;
  const backCushionHeight = (height - seatHeight) * 0.82;

  return [
    block([width - 0.02, baseHeight, depth], radius * 0.6, [
      0,
      baseHeight / 2,
      0,
    ]),
    block([innerWidth + 0.01, height, backThickness], radius, [
      0,
      height / 2,
      back - backThickness / 2,
    ]),
    ...[-1, 1].map((side) =>
      block([armWidth, armHeight, depth], radius, [
        side * (width / 2 - armWidth / 2),
        armHeight / 2,
        0,
      ]),
    ),
    ...Array.from({ length: seats }, (_, seat) => {
      const x = -innerWidth / 2 + seatWidth * (seat + 0.5);
      const cushion = block(
        [seatWidth - 0.012, cushionHeight, seatDepth],
        radius * 0.8,
        [x, baseHeight + cushionHeight / 2, back + seatDepth / 2 + 0.01],
      );
      if (!hasBackCushions) return [cushion];
      return [
        cushion,
        block(
          [seatWidth - 0.02, backCushionHeight, 0.17],
          radius,
          [x, seatHeight + backCushionHeight / 2 - 0.01, back + 0.07],
          [-0.12, 0, 0],
        ),
      ];
    }).flat(),
  ];
}

/** A small table of the nest, moved out from under the bigger one. */
function nestedTable(scale: number, height: number, offset: number) {
  const width = 0.55 * scale;
  const depth = 0.45 * scale;
  const x = offset * 0.9;
  const z = offset * 0.55;

  return [
    block([width, 0.022, depth], 0.006, [x, height - 0.011, z]),
    ...corners(width - 0.03, depth - 0.03, (legX, legZ) =>
      cylinder(0.02, 0.02, height - 0.022, [
        x + legX,
        (height - 0.022) / 2,
        z + legZ,
      ]),
    ),
  ];
}

/** Half of the outline that the lamp's foot is turned to. */
const LAMP_FOOT = [
  [0.085, 0],
  [0.125, 0.04],
  [0.142, 0.13],
  [0.11, 0.23],
  [0.05, 0.285],
  [0.03, 0.31],
] as const;

const LAMP_ARC = [
  [-0.62, 0.05],
  [-0.6, 1],
  [-0.42, 1.78],
  [0.05, 2.06],
  [0.5, 1.98],
  [0.76, 1.8],
] as const;

const FIGURES: Record<ClayFigure, () => THREE.Mesh[]> = {
  sofa: () =>
    sofa({
      width: 2.2,
      depth: 0.96,
      height: 0.76,
      seats: 1,
      seatHeight: 0.43,
      cushionHeight: 0.17,
      armWidth: 0.26,
      armHeight: 0.6,
      backThickness: 0.26,
      radius: 0.12,
    }),

  "cloud-sofa": () =>
    sofa({
      width: 2.6,
      depth: 1.1,
      height: 0.72,
      seats: 3,
      seatHeight: 0.45,
      cushionHeight: 0.21,
      armWidth: 0.36,
      armHeight: 0.62,
      backThickness: 0.3,
      radius: 0.15,
      hasBackCushions: true,
    }),

  armchair: () => [
    ...corners(0.62, 0.62, (x, z) => cylinder(0.02, 0.02, 0.1, [x, 0.05, z])),
    block([0.82, 0.28, 0.82], 0.1, [0, 0.24, 0]),
    block([0.46, 0.15, 0.56], 0.07, [0, 0.44, 0.09]),
    block([0.76, 0.66, 0.24], 0.12, [0, 0.43, -0.29]),
    block([0.2, 0.5, 0.8], 0.1, [-0.31, 0.35, 0.01]),
    block([0.2, 0.5, 0.8], 0.1, [0.31, 0.35, 0.01]),
  ],

  "lounge-chair": () => [
    ...corners(0.7, 0.7, (x, z) =>
      cylinder(
        0.022,
        0.011,
        0.14,
        [x, 0.07, z],
        [Math.sign(z) * 0.12, 0, -Math.sign(x) * 0.12],
      ),
    ),
    block([0.82, 0.12, 0.8], 0.03, [0, 0.2, 0.02]),
    block([0.66, 0.13, 0.66], 0.05, [0, 0.32, 0.08]),
    block([0.66, 0.5, 0.15], 0.06, [0, 0.56, -0.27], [-0.34, 0, 0]),
    block([0.1, 0.28, 0.76], 0.04, [-0.37, 0.36, 0]),
    block([0.1, 0.28, 0.76], 0.04, [0.37, 0.36, 0]),
  ],

  "nested-tables": () => [
    ...nestedTable(1, 0.5, 0),
    ...nestedTable(0.84, 0.44, 0.2),
    ...nestedTable(0.68, 0.38, 0.38),
  ],

  "coffee-table": () => [
    block([1.2, 0.06, 0.7], 0.01, [0, 0.31, 0]),
    block([0.14, 0.28, 0.62], 0.01, [-0.36, 0.14, 0]),
    block([0.14, 0.28, 0.62], 0.01, [0.36, 0.14, 0]),
  ],

  "table-lamp": () => [
    lump(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, 0),
          ...new THREE.SplineCurve(
            LAMP_FOOT.map(([radius, y]) => new THREE.Vector2(radius, y)),
          ).getPoints(32),
          new THREE.Vector2(0, 0.31),
        ],
        56,
      ),
      [0, 0, 0],
    ),
    cylinder(0.01, 0.01, 0.1, [0, 0.35, 0]),
    ball(0.03, [0, 0.41, 0]),
    cylinder(0.12, 0.18, 0.21, [0, 0.45, 0], undefined, true),
  ],

  "arc-lamp": () => [
    block([0.32, 0.06, 0.32], 0.01, [-0.62, 0.03, 0]),
    lump(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          LAMP_ARC.map(([x, y]) => new THREE.Vector3(x, y, 0)),
        ),
        96,
        0.018,
        12,
      ),
      [0, 0, 0],
    ),
    lump(
      new THREE.SphereGeometry(0.2, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      [0.78, 1.6, 0],
    ),
    ball(0.05, [0.78, 1.62, 0]),
  ],
};

/** A figure in one clay, centred, with its feet at y = 0. */
export function buildFigure(figure: ClayFigure, clay: THREE.Material) {
  const parts = new THREE.Group().add(...FIGURES[figure]());
  for (const part of parts.children as THREE.Mesh[]) {
    part.material = clay;
    part.castShadow = true;
    part.receiveShadow = true;
  }

  const box = new THREE.Box3().setFromObject(parts);
  const center = box.getCenter(new THREE.Vector3());
  parts.position.set(-center.x, -box.min.y, -center.z);

  return new THREE.Group().add(parts);
}
