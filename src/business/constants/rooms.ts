import type { SceneSet } from "@/src/business/utils/scene/liveScene";

export type RoomPiece = {
  /** Its page in the catalog, and its file: public/demo/<slug>.glb. */
  slug: string;
  category: string;
  /** Metres from the middle: to the right, and towards the camera. */
  x: number;
  z: number;
  /** Radians counterclockwise from facing the camera. */
  turn: number;
  /** Its bulb lights the room in the dark theme. */
  isLamp?: boolean;
};

export type Room = SceneSet & {
  /** The first one is picked from the start. */
  pieces: RoomPiece[];
};

/** The room of the home page, made of demo models. */
export const LIVING_ROOM: Room = {
  camera: {
    target: [0.24, 0.78, 0],
    distance: 8.4,
    azimuth: -0.46,
    elevation: 0.27,
  },
  reach: { x: 3.1, z: 2.1 },
  pieces: [
    { slug: "velvet-tuxedo-sofa", category: "sofas", x: 0, z: -0.6, turn: 0 },
    {
      slug: "leather-lounge-chair",
      category: "chairs",
      x: 1.62,
      z: 0.62,
      turn: -1.15,
    },
    {
      slug: "terrazzo-coffee-table",
      category: "tables",
      x: 0.1,
      z: 0.7,
      turn: 0,
    },
    {
      slug: "arc-floor-lamp",
      category: "lighting",
      x: 0.72,
      z: -0.42,
      turn: -2.6,
      isLamp: true,
    },
    {
      slug: "nordic-accent-chair",
      category: "chairs",
      x: -1.5,
      z: 0.85,
      turn: 0.95,
    },
    {
      slug: "glass-side-table",
      category: "tables",
      x: -1.5,
      z: -0.5,
      turn: 0,
    },
    {
      slug: "hammock-hanging-chair",
      category: "chairs",
      x: 2.3,
      z: -0.95,
      turn: -0.55,
    },
  ],
};
