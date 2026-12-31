import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import type { Object3D } from "three";
import { hasGraphicsCard, pixelRatioFor } from "./graphics";
import { HOME_VIEW, ModelStage } from "./modelStage";

/** How fast the model follows the pointer. */
const FOLLOW = 12;
/** Radians from its cover at which a model let go counts as back. */
const AT_REST = 0.004;

let canvas: HTMLCanvasElement | null = null;
let stage: ModelStage | null = null;
/** Takes the canvas away from the cover that has it. */
let takeBack: (() => void) | null = null;

function openStage() {
  if (!canvas || !stage) {
    canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 size-full";
    // Made anew the next time, when the browser takes this one away.
    canvas.addEventListener("webglcontextlost", () => {
      takeBack?.();
      canvas = null;
      stage = null;
    });
    stage = new ModelStage(canvas, !hasGraphicsCard());
  }
  return { canvas, stage };
}

/**
 * The model of a cover, live in its place: it turns with the pointer. All the
 * covers of a page share one canvas, as a browser keeps only so many of them.
 */
export class CoverStage {
  private readonly host: HTMLElement;
  private readonly loop: FrameLoop;
  private readonly stage: ModelStage;
  private angle = 0;
  private goal = 0;
  private isLeaving = false;

  /** Throws where there is no WebGL. */
  constructor(host: HTMLElement, model: Object3D) {
    takeBack?.();
    const open = openStage();
    this.host = host;
    this.stage = open.stage;
    takeBack = this.close;
    this.stage.resize(
      host.clientWidth,
      host.clientHeight,
      pixelRatioFor(host.clientWidth, host.clientHeight),
    );
    this.stage.show(model);
    this.draw();
    host.append(open.canvas);
    host.dataset.live = "";
    this.loop = startFrameLoop(host, this.advance);
  }

  /** `share`: how far the pointer has gone across the cover, a full turn is 1. */
  turn(share: number) {
    this.isLeaving = false;
    this.goal = -share * Math.PI * 2;
    this.loop.wake();
  }

  /** Turns back to how the cover has it, and gives it its place. */
  leave() {
    this.isLeaving = true;
    const turns = Math.round(this.angle / (Math.PI * 2));
    this.goal = turns * Math.PI * 2;
    this.loop.wake();
  }

  readonly close = () => {
    this.loop.stop();
    delete this.host.dataset.live;
    if (takeBack !== this.close) return;
    takeBack = null;
    canvas?.remove();
  };

  private draw() {
    this.stage.look({
      ...HOME_VIEW,
      azimuth: HOME_VIEW.azimuth + this.angle,
    });
    this.stage.render();
  }

  private readonly advance = (dt: number) => {
    // No graphics card: a frame takes long, so nothing glides to its place.
    const pace = hasGraphicsCard() ? 1 - Math.exp(-FOLLOW * dt) : 1;
    this.angle += (this.goal - this.angle) * pace;
    const isThere = Math.abs(this.goal - this.angle) < AT_REST;
    if (isThere) this.angle = this.goal;
    this.draw();
    if (isThere && this.isLeaving) this.close();
    return !isThere;
  };
}
