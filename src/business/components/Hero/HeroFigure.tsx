import ClayPicture from "@/src/business/components/ClayPicture";
import {
  type CategoryClay,
  DARK_FIGURE_COLOR,
} from "@/src/business/constants/clay";
import type { LiveFigure } from "@/src/business/utils/clay/liveFigure";
import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { cn } from "@/src/shared/utils/cn";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Calls back once the element is on the screen and the page has a moment. */
function whenSeen(element: Element, callback: () => void) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.at(-1)?.isIntersecting) return;
    observer.disconnect();
    // Safari has no idle callbacks.
    if (typeof requestIdleCallback === "function")
      requestIdleCallback(callback, { timeout: 2000 });
    else setTimeout(callback, 300);
  });
  observer.observe(element);
  return () => observer.disconnect();
}

type HeroFigureProps = {
  clay: CategoryClay;
  isTurning: boolean;
};

/**
 * The figure on the turntable: a picture at first, then the same figure live.
 * The picture stays under reduced motion and where there is no WebGL.
 */
function HeroFigure({ clay: { color, figure }, isTurning }: HeroFigureProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<LiveFigure | null>(null);
  const isStill = usePrefersReducedMotion();
  const { resolvedTheme } = useTheme();
  const themedColor = resolvedTheme === "dark" ? DARK_FIGURE_COLOR : color;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || isStill) return;

    let started: LiveFigure | null = null;
    let isCancelled = false;
    const stop = () => {
      started?.destroy();
      started = null;
      setLive(null);
    };
    const start = async () => {
      if (isCancelled) return;
      try {
        const { LiveFigure } =
          await import("@/src/business/utils/clay/liveFigure");
        if (isCancelled) return;
        started = new LiveFigure(host, stop);
        setLive(started);
      } catch (error) {
        console.warn("The clay figure stays a picture", error);
      }
    };
    const stopWaiting = whenSeen(host, start);

    return () => {
      isCancelled = true;
      stopWaiting();
      stop();
    };
  }, [isStill]);

  // Before the paint, so that the figure takes the picture's place unnoticed.
  useLayoutEffect(() => {
    live?.show(figure, themedColor);
  }, [live, figure, themedColor]);

  useEffect(() => {
    live?.setTurning(isTurning);
  }, [live, isTurning]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={cn(
        "absolute inset-0 touch-pan-y select-none",
        live && "cursor-grab active:cursor-grabbing",
      )}
    >
      <div className={cn("absolute inset-0", live && "invisible")}>
        <ClayPicture
          figure={figure}
          isPriority
          sizes="(min-width: 1400px) 772px, (min-width: 1024px) 55vw, 100vw"
          className="object-contain"
        />
      </div>
    </div>
  );
}

export default HeroFigure;
