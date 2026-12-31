import { type FrameLoop, startFrameLoop } from "@/src/business/utils/frameLoop";
import { rulerStep } from "./rulerStep";

/** How long the playhead takes from end to end (s), however long the ruler. */
const LENGTH = 12;
const FOLLOW = 14;
/** The ruler has at least this many numbers' worth of room. */
const MIN_RANGE = 8;
/** Numbers of the ruler and keys of a track stand no closer than this (px). */
const NUMBER_GAP = 36;
const KEY_GAP = 5;
const KEY = 5;
/** How far a key glows ahead of the playhead and behind it (px). */
const GLOW = { ahead: 16, behind: 80 };

const isOpen = (track: Element) =>
  track.getAttribute("aria-selected") === "true";

function drawKey(
  pen: CanvasRenderingContext2D,
  x: number,
  y: number,
  half: number,
  color: string,
  alpha: number,
) {
  pen.fillStyle = color;
  pen.globalAlpha = alpha;
  pen.beginPath();
  pen.moveTo(x, y - half);
  pen.lineTo(x + half, y);
  pen.lineTo(x, y + half);
  pen.lineTo(x - half, y);
  pen.fill();
}

/**
 * The dope sheet of an animation editor. Every element in `host` that has
 * `data-keys` is a track with so many keys, one for each thing it holds; the
 * tab that is open has bright ones. `data-ruler` marks where the keys go from
 * left to right, and `data-head` is the playhead: it goes over them by itself
 * or after the pointer, and its first child tells where it is.
 */
export class LiveTracks {
  private readonly host: HTMLElement;
  private readonly isCalm: boolean;
  private readonly canvas = document.createElement("canvas");
  private readonly pen: CanvasRenderingContext2D | null;
  private readonly ruler: HTMLElement;
  private readonly playhead: HTMLElement;
  private readonly tracks: HTMLElement[];
  private readonly loop: FrameLoop;
  private readonly resizeObserver: ResizeObserver;
  private readonly tabObserver: MutationObserver;
  private readonly number = new Intl.NumberFormat(
    document.documentElement.lang || undefined,
    { minimumFractionDigits: 1, maximumFractionDigits: 1 },
  );
  private colors = { grid: "", key: "", accent: "" };
  private isPlaying = true;
  /** Where the playhead is, in numbers of the ruler. */
  private at = 0;
  /** Where the pointer wants it. */
  private goal: number | null = null;

  constructor(host: HTMLElement, isCalm: boolean) {
    this.host = host;
    this.isCalm = isCalm;
    this.ruler = host.querySelector<HTMLElement>("[data-ruler]")!;
    this.playhead = host.querySelector<HTMLElement>("[data-head]")!;
    this.tracks = [...host.querySelectorAll<HTMLElement>("[data-keys]")];
    this.pen = this.canvas.getContext("2d");
    this.canvas.className = "pointer-events-none absolute inset-0 size-full";
    this.canvas.setAttribute("aria-hidden", "true");
    host.append(this.canvas);

    this.loop = startFrameLoop(host, this.advance);
    this.resizeObserver = new ResizeObserver(this.fit);
    this.resizeObserver.observe(host);
    this.tabObserver = new MutationObserver(this.loop.wake);
    this.tabObserver.observe(host, {
      attributeFilter: ["aria-selected"],
      subtree: true,
    });
    host.addEventListener("pointermove", this.lead);
    host.addEventListener("pointerleave", this.release);
    this.repaint();
    this.fit();
  }

  /** The theme has changed. */
  repaint() {
    const style = getComputedStyle(this.host);
    this.colors = {
      grid: style.getPropertyValue("--stage-grid"),
      key: style.getPropertyValue("--stage-wire"),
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
    this.tabObserver.disconnect();
    this.host.removeEventListener("pointermove", this.lead);
    this.host.removeEventListener("pointerleave", this.release);
    this.ruler.replaceChildren();
    this.canvas.remove();
  }

  /** How much the open tab has. */
  private openCount() {
    return Number(this.tracks.find(isOpen)?.dataset.keys ?? 0);
  }

  /** The last number of the ruler. */
  private get range() {
    return Math.max(
      MIN_RANGE,
      ...this.tracks.map((track) => Number(track.dataset.keys)),
    );
  }

  /** The ruler inside the host, and how wide one number of it is (px). */
  private measure() {
    const host = this.host.getBoundingClientRect();
    const ruler = this.ruler.getBoundingClientRect();
    return {
      left: ruler.left - host.left,
      top: ruler.bottom - host.top,
      unit: ruler.width / (this.range + 1),
    };
  }

  private readonly fit = () => {
    const { clientWidth, clientHeight } = this.host;
    const ratio = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = clientWidth * ratio;
    this.canvas.height = clientHeight * ratio;
    this.pen?.setTransform(ratio, 0, 0, ratio, 0, 0);

    const { unit } = this.measure();
    const step = rulerStep(unit, NUMBER_GAP);
    const numbers = Array.from(
      { length: Math.floor(this.range / step) },
      (_, index) => {
        const number = document.createElement("span");
        number.textContent = String((index + 1) * step);
        number.className = "absolute top-1/2 -translate-1/2";
        number.style.left = `${((index + 1) * step * unit).toFixed(1)}px`;
        return number;
      },
    );
    this.ruler.replaceChildren(...numbers);
    this.draw();
  };

  private readonly advance = (dt: number) => {
    // Where nothing moves by itself, it shows how much the open tab has.
    const goal = this.goal ?? (this.isCalm ? this.openCount() : null);
    const isLiving = goal === null && this.isPlaying;
    if (isLiving) {
      const end = this.range + 1;
      this.at = (this.at + (end * dt) / LENGTH) % end;
    } else if (goal !== null) {
      const pace = this.isCalm ? 1 : 1 - Math.exp(-FOLLOW * dt);
      this.at =
        Math.abs(goal - this.at) < 0.005
          ? goal
          : this.at + (goal - this.at) * pace;
    }
    this.draw();
    return isLiving || (goal !== null && this.at !== goal);
  };

  private readonly draw = () => {
    const { left, top, unit } = this.measure();
    this.playhead.style.transform = `translateX(${(left + this.at * unit).toFixed(1)}px)`;
    this.playhead.firstElementChild!.textContent = Number.isInteger(this.at)
      ? String(this.at)
      : this.number.format(this.at);

    const { pen } = this;
    if (!pen || unit <= 0) return;
    const { clientWidth, clientHeight } = this.host;
    pen.clearRect(0, 0, clientWidth, clientHeight);
    pen.fillStyle = this.colors.grid;
    pen.globalAlpha = 0.18;
    const step = rulerStep(unit, NUMBER_GAP);
    for (let mark = step; mark <= this.range; mark += step)
      pen.fillRect(Math.round(left + mark * unit), top, 1, clientHeight - top);

    // Too many to tell apart: every few of them are one key.
    const each = Math.ceil(KEY_GAP / unit);
    const size = Math.min(KEY, Math.max(unit * each * 0.34, 2));
    const host = this.host.getBoundingClientRect();
    for (const track of this.tracks) {
      const box = track.getBoundingClientRect();
      const y = box.top - host.top + box.height / 2;
      for (let key = each; key <= Number(track.dataset.keys); key += each) {
        const passed = (this.at - key) * unit;
        const reach = passed < 0 ? GLOW.ahead : GLOW.behind;
        const glow = Math.max(1 - Math.abs(passed) / reach, 0) ** 2;
        const half = size * (1 + glow * 0.7);
        const x = left + key * unit;
        if (isOpen(track))
          drawKey(pen, x, y, half, this.colors.accent, 0.8 + glow * 0.2);
        else {
          drawKey(pen, x, y, half, this.colors.key, 0.5);
          drawKey(pen, x, y, half, this.colors.accent, glow);
        }
      }
    }
    pen.globalAlpha = 1;
  };

  private readonly lead = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const { left, unit } = this.measure();
    const x = event.clientX - this.host.getBoundingClientRect().left - left;
    // Over the names it goes on by itself.
    this.goal = x < 0 || unit <= 0 ? null : Math.min(x / unit, this.range + 1);
    this.loop.wake();
  };

  private readonly release = () => {
    this.goal = null;
    this.loop.wake();
  };
}
