import type { ClayFigure } from "@/src/business/constants/clay";
import {
  hasGraphicsCard,
  pixelRatioFor,
} from "@/src/business/utils/stage/graphics";
import { type FrameLoop, startFrameLoop } from "./frameLoop";
import { Turntable } from "./turntable";

/** Radians a second: a full turn takes 66 s. */
const TURN_SPEED = (Math.PI * 2) / 66;
/** How fast a let go figure comes back to its own pace. */
const COAST = 1.8;
const MAX_FLING = 6;
/** A new figure lands on the turntable: it flattens and springs back. */
const LANDING_SPEED = 2.6;
const SPRING = 260;
const DAMPING = 13;

/**
 * Turns a clay figure inside `host`, which gets a canvas of its own. A drag to
 * the side turns it by hand; a drag up or down still scrolls the page.
 */
export class LiveFigure {
  private readonly host: HTMLElement;
  private readonly onLost: () => void;
  private readonly canvas = document.createElement("canvas");
  private readonly turntable: Turntable;
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private shown = "";
  private isTurning = true;
  private angle = 0;
  private speed = 0;
  private squash = 0;
  private squashSpeed = 0;
  private drag: { pointerId: number; x: number; time: number } | null = null;

  /** Throws where there is no WebGL. `onLost`: the browser took it away. */
  constructor(host: HTMLElement, onLost: () => void) {
    this.host = host;
    this.onLost = onLost;
    this.turntable = new Turntable(this.canvas, {
      isFrugal: !hasGraphicsCard(),
    });
    this.canvas.className = "size-full";
    this.canvas.addEventListener("webglcontextlost", onLost);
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

  show(figure: ClayFigure, color: string) {
    const shown = `${figure} ${color}`;
    if (shown === this.shown) return;
    const isRepainted = this.shown.startsWith(`${figure} `);
    const isFirst = !this.shown;
    this.shown = shown;
    this.turntable.show(figure, color);
    if (!isRepainted) {
      // The first one takes over from the still picture, just as it stands.
      this.angle = 0;
      this.speed = 0;
      this.squash = 0;
      this.squashSpeed = isFirst || !this.isTurning ? 0 : LANDING_SPEED;
    }
    this.draw();
    this.loop.wake();
  }

  setTurning(isTurning: boolean) {
    this.isTurning = isTurning;
    this.loop.wake();
  }

  destroy() {
    this.loop.stop();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.host.removeEventListener("pointerdown", this.grab);
    this.host.removeEventListener("pointermove", this.pull);
    this.host.removeEventListener("pointerup", this.letGo);
    this.host.removeEventListener("pointercancel", this.letGo);
    this.turntable.dispose();
    this.canvas.remove();
  }

  private draw() {
    if (this.shown) this.turntable.render(this.angle, this.squash);
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    if (!clientWidth || !clientHeight) return;
    this.turntable.resize(
      clientWidth,
      clientHeight,
      pixelRatioFor(clientWidth, clientHeight),
    );
    this.draw();
  };

  private readonly advance = (dt: number) => {
    if (!this.drag) {
      const pace = this.isTurning ? TURN_SPEED : 0;
      this.speed += (pace - this.speed) * (1 - Math.exp(-COAST * dt));
      this.angle += this.speed * dt;
    }
    this.squashSpeed +=
      (-SPRING * this.squash - DAMPING * this.squashSpeed) * dt;
    this.squash += this.squashSpeed * dt;
    this.draw();

    return (
      this.isTurning ||
      this.drag !== null ||
      Math.abs(this.speed) > 0.002 ||
      Math.abs(this.squashSpeed) > 0.002
    );
  };

  private readonly grab = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    this.host.setPointerCapture(event.pointerId);
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      time: event.timeStamp,
    };
    this.speed = 0;
    this.loop.wake();
  };

  private readonly pull = (event: PointerEvent) => {
    if (event.pointerId !== this.drag?.pointerId) return;
    // Half a turn across the whole stage.
    const turned =
      ((event.clientX - this.drag.x) / this.host.clientWidth) * Math.PI;
    const dt = Math.max((event.timeStamp - this.drag.time) / 1000, 0.001);
    this.angle += turned;
    this.speed = Math.min(
      Math.max(this.speed * 0.5 + (turned / dt) * 0.5, -MAX_FLING),
      MAX_FLING,
    );
    this.drag.x = event.clientX;
    this.drag.time = event.timeStamp;
  };

  private readonly letGo = (event: PointerEvent) => {
    if (event.pointerId !== this.drag?.pointerId) return;
    // Held still before it was let go: there is nothing to fling.
    if (event.timeStamp - this.drag.time > 80) this.speed = 0;
    this.drag = null;
  };
}
