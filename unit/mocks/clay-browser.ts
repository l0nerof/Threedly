import { vi } from "vitest";
import { act } from "../fixtures";

/** Milliseconds. */
const FRAME = 1000 / 60;

export type FakeAnimation = {
  target: Element;
  state: "cancelled" | "paused" | "running";
  delay: number;
};

/**
 * What the living clay needs from a browser and jsdom lacks. Nothing is on the
 * screen until `show()`, and time stands until `play()`. Without a card the
 * browser says that WebGL would be slow.
 */
export function installClayBrowser({ isStill = false, hasCard = true } = {}) {
  const box = { width: 800, height: 600 };
  const animations: FakeAnimation[] = [];
  const frames = new Map<number, FrameRequestCallback>();
  const mediaListeners = new Set<() => void>();
  const resizeCallbacks = new Set<() => void>();
  const watchers = new Set<FakeIntersectionObserver>();
  const shownAreas = new Set<Element>();
  let prefersStill = isStill;
  let frameId = 0;
  let now = 0;

  class FakeIntersectionObserver {
    readonly targets = new Set<Element>();
    readonly report: (entries: Partial<IntersectionObserverEntry>[]) => void;

    constructor(report: FakeIntersectionObserver["report"]) {
      this.report = report;
      watchers.add(this);
    }

    /** Says at once whether the target is on the screen, as the real one. */
    observe(target: Element) {
      this.targets.add(target);
      queueMicrotask(() => {
        if (!this.targets.has(target)) return;
        const isIntersecting = [...shownAreas].some((area) =>
          area.contains(target),
        );
        this.report([{ isIntersecting, target }]);
      });
    }

    unobserve(target: Element) {
      this.targets.delete(target);
    }

    disconnect() {
      this.targets.clear();
    }
  }

  class FakeResizeObserver {
    private readonly callback: () => void;

    constructor(callback: () => void) {
      this.callback = callback;
    }

    observe() {
      resizeCallbacks.add(this.callback);
    }

    disconnect() {
      resizeCallbacks.delete(this.callback);
    }
  }

  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frameId += 1;
    frames.set(frameId, frame);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("requestIdleCallback", (callback: () => void) => callback());
  vi.stubGlobal("matchMedia", (media: string) => ({
    media,
    matches: media.includes("prefers-reduced-motion") && prefersStill,
    addEventListener: (_: string, listener: () => void) =>
      mediaListeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      mediaListeners.delete(listener),
    // The old names, which next-themes still uses.
    addListener: () => {},
    removeListener: () => {},
  }));

  const spies = [
    vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockImplementation(((kind: string, options?: WebGLContextAttributes) =>
        kind === "webgl2" && (hasCard || !options?.failIfMajorPerformanceCaveat)
          ? { getExtension: () => null }
          : null) as never),
    vi
      .spyOn(Element.prototype, "clientWidth", "get")
      .mockImplementation(() => box.width),
    vi
      .spyOn(Element.prototype, "clientHeight", "get")
      .mockImplementation(() => box.height),
  ];
  Object.assign(Element.prototype, {
    setPointerCapture: () => {},
    animate(this: Element) {
      const animation: FakeAnimation = {
        target: this,
        state: "running",
        delay: 0,
      };
      animations.push(animation);
      return {
        effect: {
          updateTiming: ({ delay }: { delay: number }) => {
            animation.delay = delay;
          },
        },
        play: () => {
          animation.state = "running";
        },
        pause: () => {
          animation.state = "paused";
        },
        cancel: () => {
          animation.state = "cancelled";
        },
      };
    },
  });

  const report = (area: Element, isIntersecting: boolean) =>
    act(async () => {
      for (const watcher of watchers) {
        const entries = [...watcher.targets]
          .filter((target) => area.contains(target))
          .map((target) => ({ isIntersecting, target }));
        if (entries.length > 0) watcher.report(entries);
      }
    });

  return {
    /** Every animation started with `element.animate()`. */
    animations,
    /** Whether anything asked for another frame. */
    isDrawing: () => frames.size > 0,
    /** Scrolls the area, with all that is in it, into view… */
    show: (area: Element) => {
      shownAreas.add(area);
      return report(area, true);
    },
    /** …and out of it. */
    hide: (area: Element) => {
      shownAreas.delete(area);
      return report(area, false);
    },
    /** Lets time go by, frame by frame, each of which takes `frame` ms. */
    play: (seconds: number, frame = FRAME) =>
      act(async () => {
        for (let left = seconds * 1000; left > 0; left -= frame) {
          now += frame;
          const due = [...frames.values()];
          frames.clear();
          for (const draw of due) draw(now);
        }
      }),
    /** Every element gets this size. */
    resize: (width: number, height: number) =>
      act(async () => {
        Object.assign(box, { width, height });
        for (const callback of [...resizeCallbacks]) callback();
      }),
    preferStill: (value: boolean) =>
      act(async () => {
        prefersStill = value;
        for (const listener of [...mediaListeners]) listener();
      }),
    /** A pointer event `at` a time in ms, which jsdom cannot set itself. */
    point: (
      target: Element,
      type: string,
      { at = 0, ...init }: PointerEventInit & { at?: number },
    ) =>
      act(async () => {
        const event = new PointerEvent(type, {
          bubbles: true,
          isPrimary: true,
          pointerId: 1,
          pointerType: "mouse",
          ...init,
        });
        Object.defineProperty(event, "timeStamp", { value: at });
        target.dispatchEvent(event);
      }),
    remove: () => {
      vi.unstubAllGlobals();
      for (const spy of spies) spy.mockRestore();
      for (const name of ["animate", "setPointerCapture"])
        Reflect.deleteProperty(Element.prototype, name);
    },
  };
}

export type ClayBrowser = ReturnType<typeof installClayBrowser>;
