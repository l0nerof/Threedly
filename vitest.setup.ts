import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/** Never reports: nothing is on the screen, and nothing changes its size. */
class QuietObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// What living backgrounds ask a browser for and jsdom lacks. Specs that need
// answers put their own mocks in place of these.
Object.assign(globalThis, {
  IntersectionObserver: QuietObserver,
  ResizeObserver: QuietObserver,
  matchMedia: (media: string) =>
    Object.assign(new EventTarget(), {
      media,
      matches: false,
      onchange: null,
      addListener() {},
      removeListener() {},
    }),
});
if (typeof HTMLCanvasElement !== "undefined")
  HTMLCanvasElement.prototype.getContext = () => null;

afterEach(() => {
  cleanup();
});
