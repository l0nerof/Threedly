// What stands on the pictures that scripts/render-scenes.mjs takes. Metres and
// radians, like the rooms in src/business/constants/rooms.ts, and `room` names
// one of those: its picture holds the place until the room itself is there.

/** Between two models that stand side by side. */
const GAP = 0.34;

/**
 * Models side by side in front of a camera that is far away: they keep their
 * proportions up to the ends of the row. `widths` are how much room each takes.
 */
function lineUp(name, height, models) {
  const total =
    models.reduce((sum, [, width]) => sum + width, 0) +
    GAP * (models.length - 1);
  let left = -total / 2;
  const fov = 7;
  // A little more than the tallest one, and most of it above the floor.
  const distance = height / 2 / Math.tan((fov / 2) * (Math.PI / 180));

  return {
    name,
    size: [2800, 440],
    reach: { x: total / 2, z: 0 },
    camera: {
      target: [0, height * 0.4, 0],
      distance,
      azimuth: 0,
      elevation: 0.16,
      fov,
    },
    pieces: models.map(([slug, width, turn = 0, lift = 0]) => {
      const x = left + width / 2;
      left += width + GAP;
      return { slug, x, z: 0, turn, lift };
    }),
  };
}

const room = (name, camera, pieces) => ({
  name,
  size: [1600, 1200],
  reach: { x: 3.1, z: 3.1 },
  camera,
  pieces: pieces.map(([slug, x, z, turn = 0, lift = 0]) => ({
    slug,
    x,
    z,
    turn,
    lift,
  })),
});

export const scenes = [
  { name: "living", size: [1600, 1200], room: "LIVING_ROOM" },
  lineUp("all", 2.36, [
    ["bar-counter-table", 1.5, 0.35],
    ["tulip-side-chair", 0.6, -0.4],
    ["arc-floor-lamp", 1.7, 0.1],
    ["mid-century-sofa", 2.0, 0.3],
    ["terrazzo-coffee-table", 0.9],
    ["hammock-hanging-chair", 1.0, -0.35],
    ["velvet-armchair", 0.95, 0.5],
    ["industrial-pipe-desk", 1.4, -0.3],
    ["cantilever-chair", 0.6, 0.7],
    ["cloud-sofa", 2.5, -0.28],
  ]),
  lineUp("sofas", 1.5, [
    ["mid-century-sofa", 1.95, 0.4],
    ["curved-studio-sofa", 2.3, 0.1],
    ["velvet-tuxedo-sofa", 1.95, -0.35],
    ["chesterfield-sofa", 2.2, 0.3],
  ]),
  lineUp("tables", 1.5, [
    ["solid-oak-dining-table", 1.95, 0.45],
    ["round-marble-table", 1.2],
    ["bar-counter-table", 1.45, -0.4],
    ["terrazzo-coffee-table", 0.9],
    ["writing-secretary-desk", 0.95, 0.5],
    ["nested-side-tables", 0.9, -0.4],
  ]),
  lineUp("chairs", 1.55, [
    ["velvet-armchair", 0.95, 0.5],
    ["cantilever-chair", 0.62, -0.6],
    ["leather-lounge-chair", 0.95, 0.45],
    ["tulip-side-chair", 0.6, -0.4],
    ["papasan-bowl-chair", 1.05, 0.3],
    ["wingback-reading-chair", 0.95, -0.5],
    ["nordic-accent-chair", 0.9, 0.55],
    ["ergonomic-desk-chair", 0.7, -0.5],
  ]),
  lineUp("lighting", 2.36, [
    ["sputnik-chandelier", 1.1, 0, 1.2],
    ["neon-flex-sign", 1.3, 0.3, 0.85],
    ["arc-floor-lamp", 2, 0.1],
    ["industrial-cage-lamp", 0.7, 0, 1.2],
    ["linear-led-chandelier", 1.8, -0.3, 1.25],
    ["table-lamp-ceramic", 0.8],
    ["wall-sconce-pair", 1.2, 0.3, 1.1],
    ["arc-floor-lamp", 2, Math.PI],
    ["sputnik-chandelier", 1.1, 0.5, 1.2],
  ]),
  room(
    "dining",
    {
      target: [0, 0.82, 0],
      distance: 8.4,
      azimuth: 0.55,
      elevation: 0.3,
    },
    [
      ["solid-oak-dining-table", 0, 0],
      ["linear-led-chandelier", 0, 0, 0, 1.25],
      ["tulip-side-chair", -0.5, 0.85, Math.PI],
      ["tulip-side-chair", 0.5, 0.85, Math.PI],
      ["tulip-side-chair", -0.5, -0.85],
      ["tulip-side-chair", 0.5, -0.85],
      ["woven-rattan-chair", -1.5, 0, Math.PI / 2],
      ["woven-rattan-chair", 1.5, 0, -Math.PI / 2],
      ["console-entryway-table", -0.4, -2],
      ["table-lamp-ceramic", -0.7, -2, 0, 0.8],
    ],
  ),
  room(
    "study",
    {
      target: [0, 0.8, 0],
      distance: 7.4,
      azimuth: -0.6,
      elevation: 0.3,
    },
    [
      ["industrial-pipe-desk", -0.2, -0.3],
      ["ergonomic-desk-chair", -0.2, 0.5, Math.PI - 0.5],
      ["table-lamp-ceramic", 0.3, -0.35, 0, 0.75],
      ["writing-secretary-desk", 1.5, -0.7, -0.5],
      ["wingback-reading-chair", 1.45, 0.75, -0.9],
      ["industrial-cage-lamp", -1.35, -0.4, 0, 1.2],
      ["nested-side-tables", -1.55, 0.6, 0.5],
    ],
  ),
  room(
    "lounge",
    {
      target: [0.15, 0.8, 0],
      distance: 9.4,
      azimuth: 0.5,
      elevation: 0.29,
    },
    [
      ["l-shaped-sectional", 0, -0.6],
      ["travertine-coffee-table", -0.3, 0.75],
      ["papasan-bowl-chair", -1.9, 0.6, 1.1],
      ["barrel-accent-chair", 1.6, 1.1, -2.2],
      ["sputnik-chandelier", -0.3, 0.5, 0, 1.35],
      ["round-marble-table", 2.2, -0.9],
    ],
  ),
];
