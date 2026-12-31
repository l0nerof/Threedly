import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";

type Point = { x: number; y: number };

/** How fast the region comes where it is sent. */
const FOLLOW = 7;
/** How far it goes from its place by itself: shares of the picture. */
const ROAM = { x: 0.34, y: 0.05 };

type LiveRegionParts = {
  root: HTMLElement;
  /** What is seen around the region: they have a hole where it is. */
  wires: HTMLElement;
  /** What the region shows: it is clipped to it. */
  picture: HTMLElement;
  /** The region's border, of the size that the region has. */
  frame: HTMLElement;
  /** Hears the pointer: what is written over the picture is in it too. */
  track: HTMLElement;
};

type LiveRegionOptions = {
  /** Where its middle is while nobody leads it: shares of the picture. */
  rest: Point;
  /** It goes over the picture by itself while nobody leads it. */
  isRoaming: boolean;
  isCalm: boolean;
};

/** The rendered part of a picture, which goes where the pointer is. */
export class LiveRegion {
  private readonly parts: LiveRegionParts;
  private readonly options: LiveRegionOptions;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private isPlaying = true;
  private isLed = false;
  private time = 0;
  private at: Point;
  private goal: Point;

  constructor(parts: LiveRegionParts, options: LiveRegionOptions) {
    this.parts = parts;
    this.options = options;
    this.at = options.rest;
    this.goal = options.rest;
    parts.track.addEventListener("pointermove", this.lead);
    parts.track.addEventListener("pointerleave", this.release);
    this.loop = startFrameLoop(parts.root, this.advance);
    this.resizeObserver = new ResizeObserver(this.draw);
    this.resizeObserver.observe(parts.root);
    this.draw();
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.loop.wake();
  }

  destroy() {
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.parts.track.removeEventListener("pointermove", this.lead);
    this.parts.track.removeEventListener("pointerleave", this.release);
  }

  private readonly advance = (dt: number) => {
    const isRoaming =
      this.options.isRoaming &&
      this.isPlaying &&
      !this.isLed &&
      !this.options.isCalm;
    if (isRoaming) {
      this.time += dt;
      this.goal = {
        x: this.options.rest.x + Math.sin(this.time * 0.3) * ROAM.x,
        y: this.options.rest.y + Math.sin(this.time * 0.47) * ROAM.y,
      };
    }
    const pace = this.options.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
    const follow = (from: number, to: number) =>
      Math.abs(to - from) < 1e-4 ? to : from + (to - from) * pace;
    this.at = {
      x: follow(this.at.x, this.goal.x),
      y: follow(this.at.y, this.goal.y),
    };
    this.draw();
    return isRoaming || this.at.x !== this.goal.x || this.at.y !== this.goal.y;
  };

  private readonly draw = () => {
    const { root, wires, picture, frame } = this.parts;
    const { clientWidth, clientHeight } = root;
    const { offsetWidth, offsetHeight } = frame;
    const place = (share: number, whole: number, part: number) =>
      Math.min(
        Math.max(share * whole - part / 2, 0),
        Math.max(whole - part, 0),
      );
    const left = place(this.at.x, clientWidth, offsetWidth);
    const top = place(this.at.y, clientHeight, offsetHeight);
    const px = (length: number) => `${length.toFixed(1)}px`;
    const [x1, y1] = [px(left), px(top)];
    const [x2, y2] = [px(left + offsetWidth), px(top + offsetHeight)];
    const region = [
      `${x1} ${y1}`,
      `${x2} ${y1}`,
      `${x2} ${y2}`,
      `${x1} ${y2}`,
      `${x1} ${y1}`,
    ].join(", ");
    picture.style.clipPath = `polygon(${region})`;
    wires.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${region})`;
    frame.style.transform = `translate(${x1}, ${y1})`;
  };

  private readonly lead = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const { left, top, width, height } =
      this.parts.root.getBoundingClientRect();
    this.isLed = true;
    this.goal = {
      x: Math.min(Math.max((event.clientX - left) / width, 0), 1),
      y: Math.min(Math.max((event.clientY - top) / height, 0), 1),
    };
    this.loop.wake();
  };

  private readonly release = () => {
    this.isLed = false;
    if (!this.options.isRoaming) this.goal = this.options.rest;
    this.loop.wake();
  };
}
