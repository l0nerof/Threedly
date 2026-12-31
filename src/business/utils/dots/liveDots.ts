import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import { type Point, type Wire, pointOnWire, wireHandles } from "./wires";

/** Between two dots (px). */
const PITCH = 26;
/** How far the dots feel the pointer (px). */
const REACH = 190;
const FOLLOW = 9;
/** How far a node sways by itself (px). */
const SWAY = 3.5;
/** How long a pulse takes to run over a wire (s). */
const PULSE = 2.6;

type DotColors = { dot: string; wire: string; accent: string };

type LiveNode = {
  element: HTMLElement;
  /** Where the visitor has dragged it to, from its own place (px). */
  offset: Point;
  phase: number;
};

type LiveWire = { from: LiveNode; to: LiveNode; phase: number };

/**
 * A dotted canvas, like the one of a node editor: the dots come closer to the
 * pointer, and a slow wave goes over them. The elements in `host` that have
 * `data-node` can be dragged over it, and a wire leads to each of them from the
 * node that its `data-from` names.
 */
export class LiveDots {
  private readonly host: HTMLElement;
  private readonly isCalm: boolean;
  private readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D | null;
  private readonly nodes: LiveNode[];
  private readonly wires: LiveWire[];
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private colors: DotColors = { dot: "", wire: "", accent: "" };
  private isPlaying = true;
  private time = 0;
  /** 0–1: how much of the pointer the dots feel. */
  private pull = 0;
  private pullGoal = 0;
  private pointer: Point = { x: 0, y: 0 };
  private pointerGoal: Point = { x: 0, y: 0 };
  private hot: LiveNode | null = null;
  private drag: { node: LiveNode; id: number; from: Point } | null = null;

  constructor(host: HTMLElement, isCalm: boolean) {
    this.host = host;
    this.isCalm = isCalm;
    this.pen = this.canvas.getContext("2d");
    this.canvas.className =
      "pointer-events-none absolute inset-0 -z-10 size-full";
    this.canvas.setAttribute("aria-hidden", "true");
    host.prepend(this.canvas);

    this.nodes = [...host.querySelectorAll<HTMLElement>("[data-node]")].map(
      (element, index) => ({ element, offset: { x: 0, y: 0 }, phase: index }),
    );
    this.wires = this.nodes.flatMap((to, index) => {
      const from = this.nodes.find(
        ({ element }) => element.dataset.node === to.element.dataset.from,
      );
      return from ? [{ from, to, phase: (index * 0.37) % 1 }] : [];
    });

    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    host.addEventListener("pointermove", this.move);
    host.addEventListener("pointerleave", this.leave);
    host.addEventListener("pointerdown", this.grab);
    host.addEventListener("pointerup", this.release);
    host.addEventListener("pointercancel", this.release);
    this.repaint();
    this.fit();
  }

  /** The theme has changed. */
  repaint() {
    const style = getComputedStyle(this.host);
    this.colors = {
      dot: style.getPropertyValue("--stage-grid"),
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
    this.host.removeEventListener("pointermove", this.move);
    this.host.removeEventListener("pointerleave", this.leave);
    this.host.removeEventListener("pointerdown", this.grab);
    this.host.removeEventListener("pointerup", this.release);
    this.host.removeEventListener("pointercancel", this.release);
    for (const { element } of this.nodes) element.style.transform = "";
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
    if (isLiving) this.time += dt;
    const pace = this.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
    const follow = (from: number, to: number, close: number) =>
      Math.abs(to - from) < close ? to : from + (to - from) * pace;
    this.pull = follow(this.pull, this.pullGoal, 0.005);
    this.pointer = {
      x: follow(this.pointer.x, this.pointerGoal.x, 0.2),
      y: follow(this.pointer.y, this.pointerGoal.y, 0.2),
    };
    this.draw();
    return (
      isLiving ||
      this.drag !== null ||
      this.pull !== this.pullGoal ||
      (this.pull > 0 &&
        (this.pointer.x !== this.pointerGoal.x ||
          this.pointer.y !== this.pointerGoal.y))
    );
  };

  private readonly draw = () => {
    const { pen } = this;
    if (!pen) return;
    const { clientWidth, clientHeight } = this.host;
    pen.clearRect(0, 0, clientWidth, clientHeight);
    this.drawDots(pen, clientWidth, clientHeight);
    for (const { element, offset, phase } of this.nodes) {
      const x = offset.x + Math.sin(this.time * 0.6 + phase * 1.9) * SWAY;
      const y = offset.y + Math.cos(this.time * 0.5 + phase * 2.3) * SWAY;
      element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
    }
    this.drawWires(pen);
  };

  private drawDots(
    pen: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) {
    pen.fillStyle = this.colors.dot;
    const startX = (width % PITCH) / 2;
    const startY = (height % PITCH) / 2;
    for (let y = startY; y < height; y += PITCH) {
      for (let x = startX; x < width; x += PITCH) {
        const wave = Math.sin(x * 0.006 + y * 0.011 - this.time * 0.9);
        const awayX = this.pointer.x - x;
        const awayY = this.pointer.y - y;
        const near =
          this.pull * Math.exp(-((awayX ** 2 + awayY ** 2) / REACH ** 2) * 2.4);
        const size = 1.3 + Math.max(wave, 0) * 0.7 + near * 2.4;
        pen.globalAlpha = 0.28 + Math.max(wave, 0) * 0.26 + near * 0.46;
        // Drawn to the pointer, but never past each other.
        pen.fillRect(
          x + awayX * near * 0.09 - size / 2,
          y + awayY * near * 0.09 - size / 2,
          size,
          size,
        );
      }
    }
    pen.globalAlpha = 1;
  }

  private drawWires(pen: CanvasRenderingContext2D) {
    if (this.wires.length === 0) return;
    const host = this.host.getBoundingClientRect();
    const port = ({ element }: LiveNode, side: "left" | "right"): Point => {
      const box = element.getBoundingClientRect();
      return {
        x: box[side] - host.left,
        y: box.top - host.top + box.height / 2,
      };
    };

    for (const { from, to, phase } of this.wires) {
      const wire: Wire = { from: port(from, "right"), to: port(to, "left") };
      const isHot = this.hot === from || this.hot === to;
      const [out, into] = wireHandles(wire);
      pen.strokeStyle = isHot ? this.colors.accent : this.colors.wire;
      pen.globalAlpha = isHot ? 1 : 0.55;
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.moveTo(wire.from.x, wire.from.y);
      pen.bezierCurveTo(out.x, out.y, into.x, into.y, wire.to.x, wire.to.y);
      pen.stroke();

      pen.globalAlpha = 1;
      pen.fillStyle = this.colors.accent;
      const pulse = pointOnWire(wire, (this.time / PULSE + phase) % 1);
      for (const [{ x, y }, radius] of [
        [wire.from, 3.5],
        [wire.to, 3.5],
        [pulse, 2.5],
      ] as const) {
        pen.beginPath();
        pen.arc(x, y, radius, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }

  private at(event: PointerEvent): Point {
    const { left, top } = this.host.getBoundingClientRect();
    return { x: event.clientX - left, y: event.clientY - top };
  }

  private nodeOf(event: PointerEvent): LiveNode | null {
    const target = event.target as Element;
    return this.nodes.find(({ element }) => element.contains(target)) ?? null;
  }

  private readonly move = (event: PointerEvent) => {
    const at = this.at(event);
    if (this.drag?.id === event.pointerId) {
      const { node, from } = this.drag;
      // A node stays on the canvas, whatever the pointer does.
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = node.element;
      const { clientWidth, clientHeight } = this.host;
      node.offset = {
        x: Math.min(
          Math.max(at.x - from.x, -offsetLeft),
          clientWidth - offsetWidth - offsetLeft,
        ),
        y: Math.min(
          Math.max(at.y - from.y, -offsetTop),
          clientHeight - offsetHeight - offsetTop,
        ),
      };
    }
    if (event.pointerType === "touch") return;
    // The first dots to light up are those under the pointer.
    if (this.pull === 0) this.pointer = at;
    this.pointerGoal = at;
    this.pullGoal = 1;
    this.hot = this.drag?.node ?? this.nodeOf(event);
    this.loop.wake();
  };

  private readonly leave = () => {
    if (this.drag) return;
    this.pullGoal = 0;
    this.hot = null;
    this.loop.wake();
  };

  private readonly grab = (event: PointerEvent) => {
    const node = this.nodeOf(event);
    if (!node || event.button !== 0) return;
    const { x, y } = this.at(event);
    this.drag = {
      node,
      id: event.pointerId,
      from: { x: x - node.offset.x, y: y - node.offset.y },
    };
    this.hot = node;
    node.element.setPointerCapture(event.pointerId);
    node.element.toggleAttribute("data-dragged", true);
    this.loop.wake();
  };

  private readonly release = (event: PointerEvent) => {
    if (this.drag?.id !== event.pointerId) return;
    this.drag.node.element.toggleAttribute("data-dragged", false);
    this.drag = null;
    if (event.pointerType === "touch") this.hot = null;
    this.loop.wake();
  };
}
