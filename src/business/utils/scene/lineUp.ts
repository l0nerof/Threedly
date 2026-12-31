import type { ModelSize } from "@/src/business/utils/stage/measureModel";
import type { SceneCamera } from "./sceneStage";

/** Between two models that stand side by side (metres). */
const GAP = 0.45;
const FOV = 24;
/** Each stands a little askew, by turns: all of its sides are seen. */
const TURN = 0.32;
/** The whole row takes this much of the frame. */
const WIDE = 0.9;
const TALL = 0.68;

type Place = { x: number; z: number; turn: number };

export type LineUp = {
  places: Place[];
  /** How far from the middle the row goes (metres). */
  reach: number;
  /** For a frame that is so many times wider than it is tall. */
  cameraFor: (aspect: number) => SceneCamera;
};

/** Stands models of any size side by side, with a camera that takes them all. */
export function lineUp(sizes: ModelSize[]): LineUp {
  const turns = sizes.map((_, index) => (index % 2 === 0 ? TURN : -TURN));
  // Turned, a model takes more room than it is wide.
  const widths = sizes.map(
    ({ width, depth }) => width * Math.cos(TURN) + depth * Math.sin(TURN),
  );
  const total =
    widths.reduce((sum, width) => sum + width, 0) + GAP * (sizes.length - 1);
  const tallest = Math.max(...sizes.map(({ height }) => height));

  let left = -total / 2;
  const places = widths.map((width, index) => {
    const x = left + width / 2;
    left += width + GAP;
    return { x, z: 0, turn: turns[index] };
  });

  return {
    places,
    reach: total / 2,
    cameraFor: (aspect) => {
      const sight = Math.max(tallest / TALL, total / WIDE / aspect);
      return {
        target: [0, tallest * 0.42, 0],
        distance: sight / 2 / Math.tan((FOV / 2) * (Math.PI / 180)),
        azimuth: 0,
        elevation: 0.2,
        fov: FOV,
      };
    },
  };
}
