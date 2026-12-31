import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";

type Vector = [x: number, y: number, z: number];

const FOLLOW = 5;
/** How fast it turns by itself (radians a second). */
const TURN = 0.32;
const TILT = 0.46;
/** From the camera to the middle of the box, in halves of the box. */
const DISTANCE = 6.4;

/** The box is a little wider than it is tall: like a sofa's or a table's. */
const SIZE: Vector = [1.35, 0.8, 0.95];
const CORNERS: Vector[] = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((y) => [-1, 1].map((z): Vector => [x, y, z])),
);
/** Pairs of corners that differ along one axis only. */
const EDGES = CORNERS.flatMap((corner, from) =>
  CORNERS.flatMap((other, to) =>
    to > from &&
    corner.filter((side, axis) => side !== other[axis]).length === 1
      ? [{ from, to }]
      : [],
  ),
);
const GRID_REACH = 6;

/**
 * The box that a 3D editor draws around an object, with nothing in it. It turns
 * by itself and after the pointer. With `data-broken` on the host its edges have
 * come apart, and they get together near the pointer.
 */
export class LiveBox {
  private readonly host: HTMLElement;
  private readonly isCalm: boolean;
  private readonly isBroken: boolean;
  private readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D | null;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  /** What hears the pointer: a wider part of the page, where there is one. */
  private readonly track: HTMLElement;
  private colors = { grid: "", wire: "", accent: "", x: "", y: "", z: "" };
  private isPlaying = true;
  private time = 0;
  private turn = 0.55;
  /** What the pointer adds to the turn and to the tilt. */
  private lean = { x: 0, y: 0 };
  private leanGoal = { x: 0, y: 0 };
  /** 0–1: how far apart the edges are. */
  private gap: number;
  private gapGoal: number;

  constructor(host: HTMLElement, isCalm: boolean) {
    this.host = host;
    this.isCalm = isCalm;
    this.isBroken = host.dataset.broken !== undefined;
    this.gap = this.isBroken ? 1 : 0;
    this.gapGoal = this.gap;
    this.track = host.closest<HTMLElement>("[data-box-track]") ?? host;
    this.pen = this.canvas.getContext("2d");
    this.canvas.className = "pointer-events-none absolute inset-0 size-full";
    host.prepend(this.canvas);
    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.track.addEventListener("pointermove", this.lead);
    this.track.addEventListener("pointerleave", this.release);
    this.repaint();
    this.fit();
  }

  /** The theme has changed. */
  repaint() {
    const style = getComputedStyle(this.host);
    this.colors = {
      grid: style.getPropertyValue("--stage-grid"),
      wire: style.getPropertyValue("--stage-wire"),
      accent: style.getPropertyValue("--primary"),
      x: style.getPropertyValue("--axis-x"),
      y: style.getPropertyValue("--axis-y"),
      z: style.getPropertyValue("--axis-z"),
    };
    this.draw();
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop.wake();
  }

  destroy() {
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.track.removeEventListener("pointermove", this.lead);
    this.track.removeEventListener("pointerleave", this.release);
    this.canvas.remove();
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    const ratio = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = clientWidth * ratio;
    this.canvas.height = clientHeight * ratio;
    this.pen?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  };

  private readonly advance = (dt: number) => {
    const isLiving = this.isPlaying && !this.isCalm;
    if (isLiving) {
      this.time += dt;
      this.turn += TURN * dt;
    }
    const pace = this.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
    const follow = (from: number, to: number) =>
      Math.abs(to - from) < 1e-3 ? to : from + (to - from) * pace;
    this.lean = {
      x: follow(this.lean.x, this.leanGoal.x),
      y: follow(this.lean.y, this.leanGoal.y),
    };
    this.gap = follow(this.gap, this.gapGoal);
    this.draw();
    return (
      isLiving ||
      this.lean.x !== this.leanGoal.x ||
      this.lean.y !== this.leanGoal.y ||
      this.gap !== this.gapGoal
    );
  };

  /** Where a point of the box's own space is on the canvas (px). */
  private project([x, y, z]: Vector): [x: number, y: number] {
    const { clientWidth, clientHeight } = this.host;
    const turn = this.turn + this.lean.x * 0.9;
    const tilt = TILT + this.lean.y * 0.3;
    const turnedX = x * Math.cos(turn) - z * Math.sin(turn);
    const turnedZ = x * Math.sin(turn) + z * Math.cos(turn);
    const depth = turnedZ * Math.cos(tilt) - y * Math.sin(tilt) + DISTANCE;
    const tall = y * Math.cos(tilt) + turnedZ * Math.sin(tilt);
    const scale = (Math.min(clientHeight * 1.55, clientWidth) * 0.98) / depth;
    return [clientWidth / 2 + turnedX * scale, clientHeight / 2 - tall * scale];
  }

  private line(from: Vector, to: Vector) {
    const { pen } = this;
    if (!pen) return;
    pen.beginPath();
    pen.moveTo(...this.project(from));
    pen.lineTo(...this.project(to));
    pen.stroke();
  }

  private readonly draw = () => {
    const { pen } = this;
    if (!pen) return;
    pen.clearRect(0, 0, this.host.clientWidth, this.host.clientHeight);
    this.drawFloor(pen);

    const [wide, tall, deep] = SIZE;
    pen.lineWidth = 1.5;
    for (const [color, to] of [
      [this.colors.x, [0.34, 0, 0]],
      [this.colors.z, [0, 0.34, 0]],
      [this.colors.y, [0, 0, 0.34]],
    ] as [string, Vector][]) {
      pen.strokeStyle = color;
      this.line([0, 0, 0], to);
    }

    EDGES.forEach(({ from, to }, index) => {
      const drift = this.apart(index, CORNERS[from], CORNERS[to]);
      const corner = ([x, y, z]: Vector): Vector => [
        x * wide + drift[0],
        y * tall + drift[1],
        z * deep + drift[2],
      ];
      const [start, end] = [corner(CORNERS[from]), corner(CORNERS[to])];
      pen.strokeStyle = this.colors.wire;
      pen.setLineDash([6, 5]);
      this.line(start, end);
      pen.setLineDash([]);
      pen.fillStyle = this.colors.accent;
      for (const [x, y] of [this.project(start), this.project(end)]) {
        pen.fillRect(x - 3, y - 3, 6, 6);
      }
    });
  };

  /** How far a broken box's edge has gone from its place. */
  private apart(index: number, from: Vector, to: Vector): Vector {
    if (this.gap === 0) return [0, 0, 0];
    const far = this.gap * (0.24 + 0.1 * Math.sin(this.time * 0.8 + index));
    return from.map((side, axis) => {
      const outward = (side + to[axis]) / 2;
      const aside = Math.sin(index * 2.4 + axis * 1.7) * 0.6;
      return (outward + aside) * far;
    }) as Vector;
  }

  private drawFloor(pen: CanvasRenderingContext2D) {
    const [, tall] = SIZE;
    pen.lineWidth = 1;
    pen.strokeStyle = this.colors.grid;
    for (let step = -GRID_REACH; step <= GRID_REACH; step += 1) {
      const at = step * 0.7;
      const end = GRID_REACH * 0.7;
      pen.globalAlpha = 0.3 * (1 - Math.abs(step) / (GRID_REACH + 1));
      this.line([at, -tall, -end], [at, -tall, end]);
      this.line([-end, -tall, at], [end, -tall, at]);
    }
    pen.globalAlpha = 1;
  }

  private readonly lead = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const { left, top, width, height } = this.host.getBoundingClientRect();
    this.leanGoal = {
      x: Math.min(Math.max((event.clientX - left) / width - 0.5, -1), 1) * 2,
      y: Math.min(Math.max((event.clientY - top) / height - 0.5, -1), 1),
    };
    if (this.isBroken) this.gapGoal = 0;
    this.loop.wake();
  };

  private readonly release = () => {
    this.leanGoal = { x: 0, y: 0 };
    this.gapGoal = this.isBroken ? 1 : 0;
    this.loop.wake();
  };
}
