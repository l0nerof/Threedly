import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import {
  type Body,
  PebbleWorld,
  makeBody,
  sizePebble,
  transformOf,
} from "./pebbles";
import {
  type Shape,
  WORKSHOP_PEBBLES,
  WORKSHOP_SIZE,
  Workshop,
} from "./workshop";

/** Clay falls hard and barely bounces. */
const FALLING_CLAY = {
  gravity: 2600,
  restitution: 0.22,
  pairRestitution: 0.12,
  home: null,
  pointerRadius: 0,
  fieldRadius: 0,
  fieldStrength: 0,
};

/** Where across the box each pebble falls, in shares of its width. */
const LANES = [
  0, -0.09, 0.11, 0.22, -0.22, -0.04, 0.16, -0.14, 0.05, 0.25, -0.27, 0.09,
  -0.07, 0.18, -0.18, 0.02,
];

/** The pebbles rain in: big ones first, so the small ones land on a heap. */
function rainIn(bodies: Body[], width: number) {
  bodies.forEach((body, index) => {
    body.x = width * (0.5 + LANES[index]);
    body.y = -body.h - 12 - (index % 3) * 18;
    body.angle = ((index % 5) - 2) * 0.22;
    body.spin = index % 2 ? 2.4 : -2.4;
    body.active = false;
    body.wakeAt = 0.12 + index * 0.1;
  });
}

/** Draws the workshop into its pebbles, one for each of WORKSHOP_PEBBLES. */
export class WorkshopScene {
  private readonly root: HTMLElement;
  private readonly pebbles: HTMLElement[];
  private readonly isStill: boolean;
  private readonly loop: FrameLoop | null = null;
  private readonly startObserver: IntersectionObserver | null = null;
  private readonly resizeObserver: ResizeObserver;
  private width = 0;
  private height = 0;
  private world: PebbleWorld | null = null;
  private workshop: Workshop | null = null;
  private hasStarted = false;
  private isPlaying = true;

  /** `isStill`: a finished figure, and nothing ever moves. */
  constructor(root: HTMLElement, pebbles: HTMLElement[], isStill: boolean) {
    this.root = root;
    this.pebbles = pebbles;
    this.isStill = isStill;
    this.build();

    if (!isStill) {
      this.loop = startFrameLoop(root, this.advance);
      // The rain waits until the card is really on the screen.
      this.startObserver = new IntersectionObserver(
        (entries) => {
          if (!entries.at(-1)?.isIntersecting) return;
          this.startObserver?.disconnect();
          this.hasStarted = true;
          this.loop?.wake();
        },
        { threshold: 0.35 },
      );
      this.startObserver.observe(root);
    }
    this.resizeObserver = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = root;
      if (clientWidth !== this.width || clientHeight !== this.height)
        this.build();
    });
    this.resizeObserver.observe(root);
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop?.wake();
  }

  destroy() {
    this.loop?.stop();
    this.startObserver?.disconnect();
    this.resizeObserver.disconnect();
  }

  private build() {
    this.width = this.root.clientWidth;
    this.height = this.root.clientHeight;
    const { width, height, inset } = WORKSHOP_SIZE;
    const scale = Math.min(
      Math.max(
        Math.min(this.width / width, this.height / (height + inset)),
        0.5,
      ),
      1.15,
    );
    const ground = this.height - inset * scale;
    // Pebbles are drawn a little wider than their round bodies.
    const margin = 10 * scale;
    const bodies = WORKSHOP_PEBBLES.map((spec) => makeBody(spec, scale));
    rainIn(bodies, this.width);

    this.world = new PebbleWorld(bodies, {
      ...FALLING_CLAY,
      // The same fall time at every size.
      gravity: FALLING_CLAY.gravity * scale,
      floor: ground,
      wallLeft: margin,
      wallRight: this.width - margin,
    });
    this.workshop = new Workshop(
      this.world,
      { middle: this.width / 2, ground, scale },
      this.mould,
      this.workshop?.current,
    );
    // A new size goes on from the finished figure, without a second rain.
    if (this.isStill || this.hasStarted) this.workshop.show();
    this.draw();
  }

  private readonly mould = (
    index: number,
    { w, h, layer, form }: Shape,
  ): void => {
    const pebble = this.pebbles[index];
    pebble.hidden = false;
    sizePebble(pebble, w, h);
    pebble.style.zIndex = String(layer);
    if (form) pebble.dataset.form = form;
    else delete pebble.dataset.form;
  };

  private draw() {
    this.world?.bodies.forEach((body, index) => {
      this.pebbles[index].style.transform = transformOf(body);
    });
  }

  private readonly advance = (dt: number) => {
    if (!this.hasStarted || !this.isPlaying) return false;
    this.workshop?.advance(dt);
    this.draw();
    return true;
  };
}
