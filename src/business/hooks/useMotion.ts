import {
  isMotionPaused,
  setMotionPaused,
  subscribeToMotion,
} from "@/src/business/utils/motion";
import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { useSyncExternalStore } from "react";

/**
 * One switch for everything on the site that moves by itself. `isCalm` is the
 * visitor's own system setting: then nothing does, and there is no switch.
 */
export function useMotion() {
  const isCalm = usePrefersReducedMotion();
  const isPaused = useSyncExternalStore(
    subscribeToMotion,
    isMotionPaused,
    () => false,
  );

  return {
    isCalm,
    isPlaying: !isPaused && !isCalm,
    toggle: () => setMotionPaused(!isPaused),
  };
}
