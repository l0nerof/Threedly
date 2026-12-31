// @vitest-environment node
import {
  type PebbleSpec,
  PebbleWorld,
  type WorldConfig,
  makeBody,
} from "@/src/business/utils/clay/pebbles";
import {
  WORKSHOP_PEBBLES,
  WORKSHOP_SIZE,
  Workshop,
} from "@/src/business/utils/clay/workshop";
import { describe, expect, it } from "../fixtures";

const FRAME = 1 / 60;
const { height, inset, width } = WORKSHOP_SIZE;
const GROUND = height - inset;

function makeWorld(
  pebbles: readonly PebbleSpec[],
  config: Partial<WorldConfig> = {},
) {
  return new PebbleWorld(
    pebbles.map((pebble) => makeBody(pebble, 1)),
    {
      gravity: 2600,
      floor: GROUND,
      wallLeft: 0,
      wallRight: width,
      restitution: 0.22,
      pairRestitution: 0.12,
      home: null,
      pointerRadius: 0,
      fieldRadius: 0,
      fieldStrength: 0,
      ...config,
    },
  );
}

function run(world: { advance: (dt: number) => void }, seconds: number) {
  for (let time = 0; time < seconds; time += FRAME) world.advance(FRAME);
}

describe("pebbles", () => {
  it("fall, flatten on the floor and lie still without sinking into each other", () => {
    const world = makeWorld([
      { r: 40, tone: 1 },
      { r: 25, tone: 2 },
    ]);
    const [low, high] = world.bodies;
    Object.assign(low, { x: 250, y: 60 });
    Object.assign(high, { x: 256, y: -500 });

    // The lower one is down long before the other comes.
    let flattest = 0;
    for (let time = 0; time < 0.6; time += FRAME) {
      world.advance(FRAME);
      flattest = Math.max(flattest, low.squash);
    }
    expect(flattest).toBeGreaterThan(0.05);

    run(world, 4);
    for (const body of world.bodies) {
      expect(Math.hypot(body.vx, body.vy)).toBeLessThan(1);
      expect(body.y + body.r).toBeLessThanOrEqual(GROUND + 0.01);
    }
    expect(Math.hypot(high.x - low.x, high.y - low.y)).toBeGreaterThanOrEqual(
      low.r + high.r - 0.5,
    );
  });

  it("float around their place, shy away from the pointer and come back", () => {
    const world = makeWorld([{ r: 30, tone: 1 }], {
      gravity: 0,
      floor: null,
      home: { stiffness: 30, damping: 5.5, bob: 0 },
      fieldRadius: 150,
      fieldStrength: 2600,
    });
    const [body] = world.bodies;
    Object.assign(body, { homeX: 200, homeY: 150, x: 200, y: 150 });
    run(world, 1);
    expect(body.x).toBeCloseTo(200, 0);

    world.movePointer(160, 150, 0);
    run(world, 1);
    expect(body.x).toBeGreaterThan(210);

    world.leavePointer();
    run(world, 4);
    expect(body.x).toBeCloseTo(200, 0);
  });
});

describe("the workshop", () => {
  function open(figure = 0) {
    const world = makeWorld(WORKSHOP_PEBBLES);
    const forms: (string | null)[] = [];
    const workshop = new Workshop(
      world,
      { middle: width / 2, ground: GROUND, scale: 1 },
      (pebble, { form }) => {
        forms[pebble] = form;
      },
      figure,
    );
    return { forms, workshop, world };
  }

  it.each([0, 1, 2, 3])(
    "figure %i has a place in the box for every pebble",
    (figure) => {
      const { forms, workshop, world } = open(figure);
      workshop.show();

      for (const { h, held, w, x, y } of world.bodies) {
        expect(held).toBe(true);
        expect(x - w / 2).toBeGreaterThanOrEqual(0);
        expect(x + w / 2).toBeLessThanOrEqual(width);
        expect(y - h / 2).toBeGreaterThanOrEqual(0);
        // Soft feet sink into the floor a little.
        expect(y + h / 2).toBeLessThanOrEqual(GROUND + 2);
      }
      // Something in it is moulded: not just a heap.
      expect(forms.some(Boolean)).toBe(true);
    },
  );

  it("builds its figures in turn, over and over, and loses no pebble", () => {
    const { workshop, world } = open();
    world.bodies.forEach((body, index) => {
      body.x = width / 2 + ((index % 5) - 2) * 50;
      body.y = -40 - index * 20;
    });
    const built = [workshop.current];

    for (let time = 0; time < 60 && built.length < 6; time += FRAME) {
      workshop.advance(FRAME);
      if (workshop.current !== built.at(-1)) built.push(workshop.current);
      for (const { r, x, y } of world.bodies) {
        expect(x).toBeGreaterThan(-r);
        expect(x).toBeLessThan(width + r);
        expect(y).toBeLessThanOrEqual(GROUND);
      }
    }

    expect(built).toEqual([0, 1, 2, 3, 0, 1]);
  });
});
