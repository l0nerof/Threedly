import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import {
  type Body,
  type PebbleSpec,
  PebbleWorld,
  makeBody,
  sizePebble,
  transformOf,
} from "./pebbles";

type Floater = PebbleSpec & {
  /** Where around the clay it floats: degrees (0 = right, 90 = down)… */
  around: number;
  /** …and how far out, as a share of the clay's half-size. */
  reach: number;
  /** Behind the clay, peeking out, or in front of it. */
  layer: "back" | "front";
  /** Also on narrow screens. */
  isEverywhere?: boolean;
};

/**
 * Radii are shares of the clay's shorter side. The page draws them in this
 * order: first those behind the clay.
 */
export const FLOATERS: readonly Floater[] = [
  {
    r: 0.064,
    tone: 2,
    aspect: 1.2,
    shape: 1,
    around: -34,
    reach: 1,
    layer: "back",
    isEverywhere: true,
  },
  {
    r: 0.052,
    tone: 3,
    aspect: 1.15,
    shape: 2,
    around: 194,
    reach: 1,
    layer: "back",
    isEverywhere: true,
  },
  {
    r: 0.04,
    tone: 4,
    aspect: 1.1,
    shape: 3,
    around: -100,
    reach: 1.03,
    layer: "back",
  },
  {
    r: 0.044,
    tone: 4,
    aspect: 1.2,
    shape: 0,
    around: 146,
    reach: 0.84,
    layer: "front",
    isEverywhere: true,
  },
  {
    r: 0.035,
    tone: 1,
    aspect: 1.15,
    shape: 1,
    around: 30,
    reach: 0.86,
    layer: "front",
  },
];

const NARROW_WIDTH = 520;
/** The pebbles float out from here: a share of the way to their places. */
const START_REACH = 0.45;

/** How the clay follows the pointer: a spring, and how far it goes (px). */
const LEAN_STIFFNESS = 45;
const LEAN_DAMPING = 7;
const LEAN_X = 16;
const LEAN_Y = 12;

type FloatingClayElements = {
  root: HTMLElement;
  clay: HTMLElement;
  /** One for each of FLOATERS, in their order. */
  pebbles: HTMLElement[];
  /** The pointer moves the clay from anywhere over it. */
  track: HTMLElement;
};

/** Pebbles floating around a mass of clay that leans towards the pointer. */
export class FloatingClay {
  private readonly elements: FloatingClayElements;
  private readonly isStill: boolean;
  private readonly loop: FrameLoop | null = null;
  private readonly resizeObserver: ResizeObserver;
  private width = 0;
  private height = 0;
  private world: PebbleWorld | null = null;
  /** The pebbles in the world, in its order. */
  private floating: HTMLElement[] = [];
  private isPlaying = true;
  private pointer: { x: number; y: number } | null = null;
  /** In half-sizes of the clay. */
  private readonly lean = { x: 0, y: 0, vx: 0, vy: 0 };

  /** `isStill`: every pebble in its place, and nothing ever moves. */
  constructor(elements: FloatingClayElements, isStill: boolean) {
    this.elements = elements;
    this.isStill = isStill;
    this.build(isStill ? 1 : START_REACH);

    if (!isStill) {
      this.loop = startFrameLoop(elements.root, this.advance);
      elements.track.addEventListener("pointermove", this.follow);
      elements.track.addEventListener("pointerleave", this.leave);
    }
    this.resizeObserver = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = elements.root;
      if (clientWidth === this.width && clientHeight === this.height) return;
      this.build(1);
    });
    this.resizeObserver.observe(elements.root);
  }

  /** The turntable thumps: the clay gives, and every pebble hops. */
  thump() {
    if (!this.isPlaying || this.isStill) return;
    this.elements.root.animate(
      { scale: ["1 1", "1.035 0.95", "1 1"] },
      { duration: 360, easing: "ease-out" },
    );
    this.world?.hop(Math.min(this.width, this.height) * 0.95);
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop?.wake();
  }

  destroy() {
    const { track } = this.elements;
    this.loop?.stop();
    this.resizeObserver.disconnect();
    track.removeEventListener("pointermove", this.follow);
    track.removeEventListener("pointerleave", this.leave);
  }

  private build(startReach: number) {
    const { root, pebbles } = this.elements;
    this.width = root.clientWidth;
    this.height = root.clientHeight;
    const size = Math.min(this.width, this.height);
    const isNarrow = this.width < NARROW_WIDTH;
    const bodies: Body[] = [];
    this.floating = [];

    FLOATERS.forEach((floater, index) => {
      const pebble = pebbles[index];
      pebble.hidden = isNarrow && !floater.isEverywhere;
      if (pebble.hidden) return;

      const body = makeBody(floater, size);
      const angle = (floater.around * Math.PI) / 180;
      const offsetX = Math.cos(angle) * (this.width / 2) * floater.reach;
      const offsetY = Math.sin(angle) * (this.height / 2) * floater.reach;
      body.homeX = this.width / 2 + offsetX;
      body.homeY = this.height / 2 + offsetY;
      body.x = this.width / 2 + offsetX * startReach;
      body.y = this.height / 2 + offsetY * startReach;
      body.rest = ((index % 3) - 1) * 0.16;
      body.angle = body.rest;
      body.phase = index * 1.9;
      sizePebble(pebble, body.w, body.h);
      bodies.push(body);
      this.floating.push(pebble);
    });

    this.world = new PebbleWorld(bodies, {
      gravity: 0,
      floor: null,
      wallLeft: null,
      wallRight: null,
      restitution: 0.3,
      pairRestitution: 0.3,
      home: { stiffness: 30, damping: 5.5, bob: Math.max(size * 0.018, 4) },
      pointerRadius: 12,
      fieldRadius: size * 0.26,
      fieldStrength: 2600,
    });
    this.draw();
  }

  private draw() {
    this.world?.bodies.forEach((body, index) => {
      this.floating[index].style.transform = transformOf(body);
    });
  }

  private readonly follow = (event: PointerEvent) => {
    // A finger is about to scroll the page: the clay would only twitch.
    if (event.pointerType === "touch") return;
    this.pointer = { x: event.clientX, y: event.clientY };
  };

  private readonly leave = () => {
    this.pointer = null;
    this.world?.leavePointer();
  };

  private readonly advance = (dt: number) => {
    if (!this.world || !this.isPlaying) return false;
    this.leanTo(this.pointerTarget(this.world), dt);
    this.world.advance(dt);
    this.draw();
    return true;
  };

  /** Where the pointer is, from the clay's middle, in its half-sizes. */
  private pointerTarget(world: PebbleWorld) {
    if (!this.pointer) return { x: 0, y: 0 };
    const { left, top } = this.elements.root.getBoundingClientRect();
    const x = this.pointer.x - left;
    const y = this.pointer.y - top;
    world.movePointer(x, y, performance.now());

    const target = {
      x: (x / this.width) * 2 - 1,
      y: (y / this.height) * 2 - 1,
    };
    const pull = 0.8 * Math.min(1.25 / Math.hypot(target.x, target.y), 1);
    return { x: target.x * pull, y: target.y * pull };
  }

  /** Draws the clay towards the target, a little stretched along the way. */
  private leanTo(target: { x: number; y: number }, dt: number) {
    const { lean } = this;
    lean.vx +=
      (LEAN_STIFFNESS * (target.x - lean.x) - LEAN_DAMPING * lean.vx) * dt;
    lean.vy +=
      (LEAN_STIFFNESS * (target.y - lean.y) - LEAN_DAMPING * lean.vy) * dt;
    lean.x += lean.vx * dt;
    lean.y += lean.vy * dt;

    const amount = Math.min(Math.hypot(lean.x, lean.y), 1.2);
    const angle = Math.atan2(lean.y, lean.x);
    this.elements.clay.style.transform = [
      `translate3d(${(lean.x * LEAN_X).toFixed(2)}px, ${(lean.y * LEAN_Y).toFixed(2)}px, 0)`,
      `rotate(${angle.toFixed(4)}rad)`,
      `scale(${(1 + 0.05 * amount).toFixed(4)}, ${(1 - 0.035 * amount).toFixed(4)})`,
      `rotate(${(-angle).toFixed(4)}rad)`,
    ].join(" ");
  }
}
