"use client";

import ClayPauseButton from "@/src/business/components/ClayPauseButton";
import ClayPebble from "@/src/business/components/ClayPebble";
import { WORKSHOP_PEBBLES } from "@/src/business/utils/clay/workshop";
import { WorkshopScene } from "@/src/business/utils/clay/workshopScene";
import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { cn } from "@/src/shared/utils/cn";
import { useEffect, useRef, useState } from "react";

type ClayWorkshopProps = {
  className?: string;
};

/**
 * Pebbles that build a piece of furniture, let it fall and start on another.
 * Made for a dark slab: the pause button takes the slab's text colour.
 */
function ClayWorkshop({ className }: ClayWorkshopProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<WorkshopScene | null>(null);
  const isStill = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const scene = new WorkshopScene(
      root,
      [...root.querySelectorAll<HTMLElement>("[data-shape]")],
      isStill,
    );
    sceneRef.current = scene;

    return () => {
      sceneRef.current = null;
      scene.destroy();
    };
  }, [isStill]);

  useEffect(() => {
    sceneRef.current?.setPlaying(isPlaying);
  }, [isPlaying, isStill]);

  return (
    <div className={cn("relative", className)}>
      <div
        ref={rootRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 isolate"
      >
        {WORKSHOP_PEBBLES.map((pebble, index) => (
          <ClayPebble
            key={index}
            pebble={pebble}
            className="transition-[border-radius] duration-360 ease-out"
          />
        ))}
      </div>
      <ClayPauseButton
        isPlaying={isPlaying}
        onToggle={() => setIsPlaying(!isPlaying)}
        className="absolute top-3.5 right-3.5 border-transparent bg-current/12 text-inherit shadow-none inset-shadow-none hover:border-transparent hover:bg-current/22 hover:shadow-none focus-visible:ring-current/60"
      />
    </div>
  );
}

export default ClayWorkshop;
