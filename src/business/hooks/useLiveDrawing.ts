import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { useMotion } from "./useMotion";

type LiveDrawing = {
  /** The theme has changed. */
  repaint: () => void;
  /** Whether it may move by itself. */
  setPlaying: (isPlaying: boolean) => void;
  destroy: () => void;
};

/**
 * Keeps a drawing in the element that takes the returned ref. It is made anew
 * when `key` changes, for a drawing that reads the page.
 */
export function useLiveDrawing(
  Drawing: new (host: HTMLElement, isCalm: boolean) => LiveDrawing,
  key?: string,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<LiveDrawing | null>(null);
  const { isCalm, isPlaying } = useMotion();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!hostRef.current) return;
    const drawing = new Drawing(hostRef.current, isCalm);
    drawingRef.current = drawing;
    return () => {
      drawingRef.current = null;
      drawing.destroy();
    };
  }, [Drawing, isCalm, key]);

  useEffect(() => {
    drawingRef.current?.setPlaying(isPlaying);
  }, [isCalm, isPlaying, key]);

  useEffect(() => {
    // The theme's class comes to the page after this effect.
    const frame = requestAnimationFrame(() => drawingRef.current?.repaint());
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  return hostRef;
}
