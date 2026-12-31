"use client";

import { useLiveDrawing } from "@/src/business/hooks/useLiveDrawing";
import { LiveCubes } from "@/src/business/utils/cubes/liveCubes";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type LimitCubesProps = {
  className?: string;
  /** Holds the slots: see `CubeSlot`. */
  children: ReactNode;
};

/** Draws an array of cubes over every slot in it: a cube for each download. */
function LimitCubes({ className, children }: LimitCubesProps) {
  const hostRef = useLiveDrawing(LiveCubes);

  return (
    <div ref={hostRef} className={cn("relative", className)}>
      {children}
    </div>
  );
}

type CubeSlotProps = {
  count: number;
  /** So many of them are used up. */
  used?: number;
  className?: string;
};

/** Where an array of cubes goes. What it shows is also written near it. */
export function CubeSlot({ className, count, used = 0 }: CubeSlotProps) {
  return (
    <div
      aria-hidden
      data-count={count}
      data-used={used}
      className={cn("h-44", className)}
    />
  );
}

export default LimitCubes;
