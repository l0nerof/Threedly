import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import type { Object3D } from "three";
import { hasGraphicsCard, pixelRatioFor } from "./graphics";
import type { StageColors, StageLook } from "./looks";
import {
  HOME_VIEW,
  ModelStage,
  type StageRuler,
  type StageSide,
  type StageView,
  clampView,
} from "./modelStage";

const FULL_TURN = Math.PI * 2;
/** Radians a second: a full turn takes 48 s. */
const TURN_SPEED = FULL_TURN / 48;
/** How fast the camera comes where it is sent. */
const FOLLOW = 9;
/** Seconds that it stays where the reader has turned it. */
const REST = 5;
/** Seconds that a new look takes to come across the canvas. */
const SWEEP = 0.7;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);

export type LiveStageOptions = {
  /** The browser took WebGL away. */
  onLost: () => void;
  /** After every frame: where the sides of the model are, and the camera. */
  onDraw?: (rulers: StageRuler[], view: StageView) => void;
};

/** Another look on the right of a line across the canvas (0–1). */
type StageSplit = { look: StageLook; divider: number };

/**
 * A model that can be looked at from all around inside `host`, which gets a
 * canvas of its own. A drag turns it; on a touch screen a drag up or down still
 * scrolls the page.
 */
export class LiveStage {
  private readonly host: HTMLElement;
  private readonly options: LiveStageOptions;
  private readonly canvas = document.createElement("canvas");
  /** No graphics card: a frame takes long, so nothing glides to its place. */
  private readonly isFrugal = !hasGraphicsCard();
  private readonly stage: ModelStage;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private hasModel = false;
  private isTurning = false;
  private view = HOME_VIEW;
  private goal = HOME_VIEW;
  private look: StageLook = "render";
  private split: StageSplit | null = null;
  private rest = 0;
  private sweep: { from: StageLook; progress: number } | null = null;
  private drag: { pointerId: number; x: number; y: number } | null = null;

  /** Throws where there is no WebGL. */
  constructor(host: HTMLElement, options: LiveStageOptions) {
    this.host = host;
    this.options = options;
    this.stage = new ModelStage(this.canvas, this.isFrugal);
    this.canvas.className = "size-full";
    this.canvas.addEventListener("webglcontextlost", options.onLost);
    host.append(this.canvas);
    host.addEventListener("pointerdown", this.grab);
    host.addEventListener("pointermove", this.pull);
    host.addEventListener("pointerup", this.letGo);
    host.addEventListener("pointercancel", this.letGo);

    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.fit();
  }

  get size(): Record<StageSide, number> {
    return this.stage.size;
  }

  /** Where the camera is, or is on its way to. */
  get heading(): StageView {
    return this.goal;
  }

  show(model: Object3D, view = HOME_VIEW) {
    this.stage.show(model);
    this.hasModel = true;
    this.view = view;
    this.goal = view;
    this.stage.look(this.view);
    this.draw();
    this.loop.wake();
  }

  setColors(colors: StageColors) {
    this.stage.setColors(colors);
    this.draw();
  }

  setGrid(isVisible: boolean) {
    this.stage.setGrid(isVisible);
    this.draw();
  }

  setTurning(isTurning: boolean) {
    this.isTurning = isTurning;
    this.loop.wake();
  }

  /**
   * The new look comes from the left, over the one that is there. That draws
   * both of them, so a processor has the new one on at once.
   */
  setLook(look: StageLook, isCalm = false) {
    if (look === this.look) return;
    const isSwept = !isCalm && !this.isFrugal && !this.split;
    this.sweep = isSwept ? { from: this.look, progress: 0 } : null;
    this.look = look;
    if (!isSwept) this.dress();
    this.draw();
    this.loop.wake();
  }

  /** Shows two looks of the model at once, or one of them again. */
  setSplit(split: StageSplit | null) {
    this.split = split;
    this.sweep = null;
    this.dress();
    this.draw();
  }

  /** Sends the camera on from where it is: radians, and a factor for zoom. */
  move({ azimuth = 0, elevation = 0, zoom = 1 }: Partial<StageView>) {
    this.goal = clampView({
      azimuth: this.goal.azimuth + azimuth,
      elevation: this.goal.elevation + elevation,
      zoom: this.goal.zoom * zoom,
    });
    this.loop.wake();
  }

  /** Back to the first view. */
  reset() {
    this.face(HOME_VIEW);
  }

  /** Shows the whole model from one side, the short way round. */
  face({ azimuth, elevation }: Pick<StageView, "azimuth" | "elevation">) {
    const turns = Math.round((this.view.azimuth - azimuth) / FULL_TURN);
    this.goal = clampView({
      azimuth: azimuth + turns * FULL_TURN,
      elevation,
      zoom: HOME_VIEW.zoom,
    });
    this.rest = REST;
    this.loop.wake();
  }

  picture(width: number, aspect: number): Promise<Blob | null> {
    return this.stage.picture(width, aspect);
  }

  destroy() {
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("webglcontextlost", this.options.onLost);
    this.host.removeEventListener("pointerdown", this.grab);
    this.host.removeEventListener("pointermove", this.pull);
    this.host.removeEventListener("pointerup", this.letGo);
    this.host.removeEventListener("pointercancel", this.letGo);
    this.stage.dispose();
    this.canvas.remove();
  }

  private draw() {
    if (!this.hasModel) return;
    this.stage.render();
    this.options.onDraw?.(this.stage.rulers(), this.view);
  }

  private dress() {
    if (this.split) {
      this.stage.setLook(this.look, this.split.look, this.split.divider);
    } else this.stage.setLook(this.look);
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    if (!clientWidth || !clientHeight) return;
    this.stage.resize(
      clientWidth,
      clientHeight,
      pixelRatioFor(clientWidth, clientHeight),
    );
    this.draw();
  };

  private readonly advance = (dt: number) => {
    this.rest = Math.max(this.rest - dt, 0);
    if (this.isTurning && !this.drag && !this.rest) {
      this.goal = {
        ...this.goal,
        azimuth: this.goal.azimuth + TURN_SPEED * dt,
      };
    }
    const pace = 1 - Math.exp(-FOLLOW * dt);
    const follow = (from: number, to: number) =>
      this.isFrugal || Math.abs(to - from) < 1e-4
        ? to
        : from + (to - from) * pace;
    this.view = {
      azimuth: follow(this.view.azimuth, this.goal.azimuth),
      elevation: follow(this.view.elevation, this.goal.elevation),
      zoom: follow(this.view.zoom, this.goal.zoom),
    };
    this.stage.look(this.view);

    if (this.sweep) {
      this.sweep.progress += dt / SWEEP;
      if (this.sweep.progress >= 1) {
        this.sweep = null;
        this.dress();
      } else {
        this.stage.setLook(
          this.look,
          this.sweep.from,
          easeInOut(this.sweep.progress),
        );
      }
    }
    this.draw();

    return (
      this.isTurning ||
      this.drag !== null ||
      this.sweep !== null ||
      this.view.azimuth !== this.goal.azimuth ||
      this.view.elevation !== this.goal.elevation ||
      this.view.zoom !== this.goal.zoom
    );
  };

  private readonly grab = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    this.host.setPointerCapture(event.pointerId);
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    this.loop.wake();
  };

  private readonly pull = (event: PointerEvent) => {
    if (event.pointerId !== this.drag?.pointerId) return;
    // Half a turn across the whole stage.
    const radians = Math.PI / this.host.clientWidth;
    this.move({
      azimuth: (this.drag.x - event.clientX) * radians,
      elevation: (event.clientY - this.drag.y) * radians * 0.7,
    });
    this.drag.x = event.clientX;
    this.drag.y = event.clientY;
  };

  private readonly letGo = (event: PointerEvent) => {
    if (event.pointerId !== this.drag?.pointerId) return;
    this.drag = null;
    this.rest = REST;
  };
}
