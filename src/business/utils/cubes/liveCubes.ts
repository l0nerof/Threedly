import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import { type CubePaint, cubePaint, drawCube } from "./drawCube";
import { CUBE, type Cube, layOutCubes, scaleToFit } from "./layout";

/** Seconds between the first cube and the last one of an array. */
const BUILD = 0.9;
/** How long each of them falls, and from how high (px). */
const FALL = 0.32;
const FALL_HEIGHT = 46;
/** How far the pointer is felt, and how high the cubes under it rise (px). */
const REACH = 46;
const RISE = 20;
const FOLLOW = 10;

type LiveCube = Cube & { lift: number; order: number };

type CubeArray = {
  slot: HTMLElement;
  cubes: LiveCube[];
  /** So many of the first ones are used up. */
  used: number;
  /** Seconds since it came into view, or null before that. */
  age: number | null;
  x: number;
  y: number;
};

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Arrays of cubes, each over its own slot of `host`: `data-count` tells how
 * many there are, and `data-used` how many of them are used up. All the cubes
 * are of one size, so that the arrays can be compared. They come one by one as
 * the slot scrolls into view, breathe, and rise under the pointer.
 */
export class LiveCubes {
  private readonly host: HTMLElement;
  private readonly isCalm: boolean;
  private readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D | null;
  private readonly arrays: CubeArray[];
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private readonly slotObserver: IntersectionObserver;
  private pointer: { x: number; y: number } | null = null;
  private paint: Record<"hot" | "plain" | "used", CubePaint>;
  private isPlaying = true;
  private time = 0;
  private scale = 1;

  constructor(host: HTMLElement, isCalm: boolean) {
    this.host = host;
    this.isCalm = isCalm;
    this.pen = this.canvas.getContext("2d");
    this.canvas.className = "pointer-events-none absolute inset-0 size-full";
    this.canvas.setAttribute("aria-hidden", "true");
    host.prepend(this.canvas);
    this.arrays = [...host.querySelectorAll<HTMLElement>("[data-count]")].map(
      (slot) => ({
        slot,
        cubes: layOutCubes(Number(slot.dataset.count))
          .map((cube) => ({ ...cube, lift: 0, order: 0 }))
          .map((cube, _, all) => ({
            ...cube,
            // They come row by row, whatever the order they are painted in.
            order:
              all.filter(
                ({ col, row }) =>
                  row < cube.row || (row === cube.row && col < cube.col),
              ).length / all.length,
          })),
        used: Number(slot.dataset.used ?? 0),
        age: isCalm ? Infinity : null,
        x: 0,
        y: 0,
      }),
    );
    this.paint = this.readPaint();

    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.slotObserver = new IntersectionObserver(this.meet, { threshold: 0.4 });
    for (const { slot } of this.arrays) this.slotObserver.observe(slot);
    host.addEventListener("pointermove", this.lead);
    host.addEventListener("pointerleave", this.release);
    this.fit();
  }

  /** The theme has changed. */
  repaint() {
    this.paint = this.readPaint();
    this.draw();
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop.wake();
  }

  destroy() {
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.slotObserver.disconnect();
    this.host.removeEventListener("pointermove", this.lead);
    this.host.removeEventListener("pointerleave", this.release);
    this.canvas.remove();
  }

  private readPaint() {
    return {
      plain: cubePaint(this.host, "plain"),
      used: cubePaint(this.host, "used"),
      hot: cubePaint(this.host, "hot"),
    };
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    const ratio = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = clientWidth * ratio;
    this.canvas.height = clientHeight * ratio;
    this.pen?.setTransform(ratio, 0, 0, ratio, 0, 0);
    const host = this.host.getBoundingClientRect();
    for (const array of this.arrays) {
      const slot = array.slot.getBoundingClientRect();
      array.x = slot.left - host.left + slot.width / 2;
      array.y = slot.top - host.top + slot.height / 2;
    }
    this.scale = Math.min(
      ...this.arrays.map(({ cubes, slot }) =>
        scaleToFit(cubes, slot.clientWidth, slot.clientHeight),
      ),
    );
    this.draw();
  };

  private readonly meet = (entries: IntersectionObserverEntry[]) => {
    for (const { isIntersecting, target } of entries) {
      const array = this.arrays.find(({ slot }) => slot === target);
      if (!isIntersecting || !array || array.age !== null) continue;
      array.age = 0;
      this.loop.wake();
    }
  };

  private readonly advance = (dt: number) => {
    const isBreathing = this.isPlaying && !this.isCalm;
    if (isBreathing) this.time += dt;
    const pace = this.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
    let isMoving = false;

    for (const array of this.arrays) {
      if (array.age === null) continue;
      if (array.age < BUILD + FALL) {
        array.age += dt;
        isMoving = true;
      }
      for (const cube of array.cubes) {
        const goal = this.pullOn(
          array.x + cube.x * this.scale,
          array.y + cube.y * this.scale,
        );
        if (Math.abs(goal - cube.lift) < 0.002) {
          cube.lift = goal;
          continue;
        }
        cube.lift += (goal - cube.lift) * pace;
        isMoving = true;
      }
    }
    this.draw();
    return isBreathing || isMoving;
  };

  /** 0–1: how much of the pointer is felt at this point. */
  private pullOn(x: number, y: number): number {
    if (!this.pointer) return 0;
    // The floor is seen at an angle: up and down it is half as long.
    const far = Math.hypot(x - this.pointer.x, (y - this.pointer.y) * 2);
    return Math.exp(-((far / (REACH * this.scale)) ** 2));
  }

  private draw() {
    const { pen, scale } = this;
    if (!pen) return;
    pen.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const { age, cubes, used, x, y } of this.arrays) {
      if (age === null) continue;
      cubes.forEach((cube) => {
        const fall = (age - cube.order * BUILD) / FALL;
        if (fall <= 0) return;
        const left = 1 - easeOut(Math.min(fall, 1));
        const breath = this.isCalm
          ? 0
          : (Math.sin(this.time * 1.3 - (cube.col + cube.row) * 0.55) + 1) *
            1.6;
        const index = Math.round(cube.order * cubes.length);
        pen.globalAlpha = Math.min(fall * 2, 1);
        drawCube(
          pen,
          {
            x: x + cube.x * scale,
            y:
              y +
              (CUBE.height / 2 +
                cube.y -
                left * FALL_HEIGHT -
                cube.lift * RISE -
                breath) *
                scale,
            half: CUBE.half * scale,
            height: CUBE.height * scale,
          },
          index < used
            ? this.paint.used
            : cube.lift > 0.45
              ? this.paint.hot
              : this.paint.plain,
        );
      });
    }
    pen.globalAlpha = 1;
  }

  private readonly lead = (event: PointerEvent) => {
    const { left, top } = this.host.getBoundingClientRect();
    this.pointer = { x: event.clientX - left, y: event.clientY - top };
    this.loop.wake();
  };

  private readonly release = () => {
    this.pointer = null;
    this.loop.wake();
  };
}
