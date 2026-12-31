/** Whether the backgrounds of the site move, for this visitor on this device. */
const KEY = "threedly:motion";
const PAUSED = "paused";
const listeners = new Set<() => void>();

/** While storage is off (a private window), the choice lasts for the visit. */
let fallback: string | null = null;

export function subscribeToMotion(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function isMotionPaused(): boolean {
  try {
    return localStorage.getItem(KEY) === PAUSED;
  } catch {
    return fallback === PAUSED;
  }
}

export function setMotionPaused(isPaused: boolean) {
  fallback = isPaused ? PAUSED : null;
  try {
    if (isPaused) localStorage.setItem(KEY, PAUSED);
    else localStorage.removeItem(KEY);
  } catch {
    // The fallback has it.
  }
  for (const listener of listeners) listener();
}
