"use client";

import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { type ReactNode, useLayoutEffect, useRef } from "react";

/** A short way up to its place. */
const LANDING: Keyframe[] = [{ translate: "0 20px" }, { translate: "0 0" }];
const LANDING_DURATION = 520;
/** Between the items that come into view together (ms). */
const LANDING_STAGGER = 55;

type LandingsProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Lets its `data-land` items land as they scroll into view. Until then they
 * stand a little lower, but in full sight: nothing waits for its animation.
 */
function Landings({ children, className }: LandingsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isStill = usePrefersReducedMotion();

  // Before the paint: what is already in view stays where it is.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || isStill) return;

    const landings = new Map<Element, Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter(({ isIntersecting }) => isIntersecting)
          .forEach(({ target }, order) => {
            const landing = landings.get(target);
            observer.unobserve(target);
            landing?.effect?.updateTiming({ delay: order * LANDING_STAGGER });
            landing?.play();
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    for (const item of root.querySelectorAll("[data-land]")) {
      if (item.getBoundingClientRect().top < window.innerHeight) continue;
      const landing = item.animate(LANDING, {
        duration: LANDING_DURATION,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      });
      landing.pause();
      landings.set(item, landing);
      observer.observe(item);
    }

    return () => {
      observer.disconnect();
      landings.forEach((landing) => landing.cancel());
    };
  }, [isStill]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

export default Landings;
