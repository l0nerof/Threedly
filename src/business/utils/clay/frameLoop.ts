export type FrameLoop = { wake: () => void; stop: () => void };

/** A longer pause between frames (a busy page) counts as this much (s). */
const MAX_FRAME = 1 / 20;
/** A frame that came later than this was slow (ms). */
const SLOW_FRAME = 50;
/** The longest rest after one (ms). */
const MAX_REST = 1000;

/**
 * Calls `frame` with the seconds since the last one while `target` is on the
 * screen; a hidden tab gets no frames anyway. `frame` returns false when
 * nothing is left to move, and `wake()` starts it again. Off the screen the
 * target carries `data-offscreen`, so that CSS pauses its own loops too.
 *
 * Where a frame is slow, the page gets as much time for itself before the next
 * one: without a graphics card it stands still while it waits for a frame.
 */
export function startFrameLoop(
  target: Element,
  frame: (dt: number) => boolean,
): FrameLoop {
  let handle = 0;
  let last = 0;
  let restsUntil = 0;
  let isVisible = false;
  let isRunning = false;

  const tick = (now: number) => {
    const passed = last ? now - last : 0;
    if (!restsUntil && passed > SLOW_FRAME)
      restsUntil = now + Math.min(passed, MAX_REST);
    if (now < restsUntil) {
      handle = requestAnimationFrame(tick);
      return;
    }
    restsUntil = 0;
    const dt = last ? Math.min(passed / 1000, MAX_FRAME) : 1 / 60;
    last = now;
    if (frame(dt) && isVisible) handle = requestAnimationFrame(tick);
    else isRunning = false;
  };
  const wake = () => {
    if (isRunning || !isVisible) return;
    isRunning = true;
    last = 0;
    handle = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver((entries) => {
    isVisible = entries.at(-1)?.isIntersecting ?? false;
    target.toggleAttribute("data-offscreen", !isVisible);
    wake();
  });
  observer.observe(target);

  return {
    wake,
    stop: () => {
      cancelAnimationFrame(handle);
      observer.disconnect();
      isRunning = false;
      isVisible = false;
    },
  };
}
