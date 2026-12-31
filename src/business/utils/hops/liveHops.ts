import {
  type CubePaint,
  cubePaint,
  drawCube,
} from "@/src/business/utils/cubes/drawCube";
import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";

/** How long the whole track takes (s): the same for every plan. */
const LENGTH = 5.2;
const FOLLOW = 14;
/** The track's own margin on both sides (px). */
const MARGIN = 34;
const CUBE = { half: 17, height: 19 };
/** The dots of the path are this far apart (px). */
const PATH_STEP = 7;
/** Where a cube stands while it may not move: in the middle of a hop. */
const REST = 0.42;

/** 0–1: how high a cube is at this share of the way with so many hops in it. */
export function hopHeight(share: number, hops: number): number {
  const inHop = (share * hops) % 1;
  return 4 * inHop * (1 - inHop);
}

/**
 * A cube that hops over a timeline, with its motion path and a keyframe for
 * each landing. `data-hops` of the host tells how many hops there are: the
 * more, the faster the pace. The pointer moves the playhead.
 */
export class LiveHops {
  private readonly host: HTMLElement;
  private readonly isCalm: boolean;
  private readonly hops: number;
  private readonly isAccent: boolean;
  private readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D | null;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  /** What hears the pointer: the whole card, where there is one. */
  private readonly track: HTMLElement;
  private paint: CubePaint = { top: "", left: "", right: "" };
  private colors = { grid: "", wire: "", accent: "" };
  private isPlaying = true;
  private share = REST;
  private goal: number | null = null;

  constructor(host: HTMLElement, isCalm: boolean) {
    this.host = host;
    this.isCalm = isCalm;
    this.hops = Number(host.dataset.hops);
    this.isAccent = host.dataset.accent !== undefined;
    this.track = host.closest<HTMLElement>("[data-hop-card]") ?? host;
    this.pen = this.canvas.getContext("2d");
    this.canvas.className = "pointer-events-none absolute inset-0 size-full";
    host.prepend(this.canvas);
    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.track.addEventListener("pointermove", this.scrub);
    this.track.addEventListener("pointerleave", this.release);
    this.repaint();
    this.fit();
  }

  /** The theme has changed. */
  repaint() {
    const style = getComputedStyle(this.host);
    this.paint = cubePaint(this.host, this.isAccent ? "used" : "plain");
    this.colors = {
      grid: style.getPropertyValue("--stage-grid"),
      wire: style.getPropertyValue("--stage-wire"),
      accent: style.getPropertyValue("--primary"),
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
    this.track.removeEventListener("pointermove", this.scrub);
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
    const isRunning = this.goal === null && this.isPlaying && !this.isCalm;
    if (isRunning) this.share = (this.share + dt / LENGTH) % 1;
    if (this.goal !== null) {
      const pace = this.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
      const left = this.goal - this.share;
      this.share = Math.abs(left) < 5e-4 ? this.goal : this.share + left * pace;
    }
    this.draw();
    return isRunning || (this.goal !== null && this.share !== this.goal);
  };

  private readonly draw = () => {
    const { pen } = this;
    if (!pen) return;
    const { clientWidth: width, clientHeight: height } = this.host;
    pen.clearRect(0, 0, width, height);
    const length = width - MARGIN * 2;
    const track = height - 26;
    const floor = track - 34;
    const jump = Math.min(floor - CUBE.height - 26, 82);
    const playhead = MARGIN + this.share * length;

    this.drawTrack(pen, { length, track, height, playhead });
    for (let x = 0; x <= length; x += PATH_STEP) {
      const isPast = MARGIN + x <= playhead;
      pen.fillStyle = isPast ? this.colors.accent : this.colors.wire;
      pen.globalAlpha = isPast ? 0.9 : 0.5;
      const y = floor - hopHeight(x / length, this.hops) * jump;
      pen.fillRect(MARGIN + x - 1, y - CUBE.height / 2 - 1, 2, 2);
    }
    pen.globalAlpha = 1;

    const rise = hopHeight(this.share, this.hops);
    // The shadow grows and fades with the height.
    pen.globalAlpha = 0.34 - rise * 0.22;
    pen.fillStyle = "#000000";
    pen.beginPath();
    pen.ellipse(
      playhead,
      floor + CUBE.half * 0.42,
      CUBE.half * (1 + rise * 0.35),
      CUBE.half * 0.5,
      0,
      0,
      Math.PI * 2,
    );
    pen.fill();
    pen.globalAlpha = 1;
    drawCube(pen, { ...CUBE, x: playhead, y: floor - rise * jump }, this.paint);
  };

  /** The ruler with a keyframe for each landing, and the playhead over it. */
  private drawTrack(
    pen: CanvasRenderingContext2D,
    {
      length,
      track,
      height,
      playhead,
    }: { length: number; track: number; height: number; playhead: number },
  ) {
    pen.fillStyle = this.colors.grid;
    pen.globalAlpha = 0.55;
    const ticks = 40;
    for (let tick = 0; tick <= ticks; tick += 1) {
      const isLong = tick % 5 === 0;
      const tall = isLong ? 9 : 5;
      pen.fillRect(MARGIN + (length * tick) / ticks, height - tall, 1, tall);
    }
    pen.fillRect(0, track, this.host.clientWidth, 1);
    pen.globalAlpha = 1;

    pen.fillStyle = this.colors.accent;
    pen.fillRect(playhead - 0.75, 0, 1.5, height);
    for (let hop = 0; hop <= this.hops; hop += 1) {
      const x = MARGIN + (length * hop) / this.hops;
      const isPassed = x <= playhead + 0.5;
      pen.fillStyle = isPassed ? this.colors.accent : this.colors.wire;
      pen.beginPath();
      pen.moveTo(x, track - 6);
      pen.lineTo(x + 6, track);
      pen.lineTo(x, track + 6);
      pen.lineTo(x - 6, track);
      pen.closePath();
      pen.fill();
    }
  }

  private readonly scrub = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const { left, width } = this.host.getBoundingClientRect();
    const share = (event.clientX - left - MARGIN) / (width - MARGIN * 2);
    this.goal = Math.min(Math.max(share, 0), 1);
    this.loop.wake();
  };

  private readonly release = () => {
    this.goal = null;
    this.loop.wake();
  };
}
