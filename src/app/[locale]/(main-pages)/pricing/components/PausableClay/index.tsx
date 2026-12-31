"use client";

import ClayPauseButton from "@/src/business/components/ClayPauseButton";
import { type ReactNode, useState } from "react";

type PausableClayProps = {
  /** Shares its last line with the button. */
  header: ReactNode;
  children: ReactNode;
};

/** One button stops and starts every clay animation inside. */
function PausableClay({ header, children }: PausableClayProps) {
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <div
      data-paused={isPlaying ? undefined : ""}
      className="flex flex-col gap-8 data-paused:**:[animation-play-state:paused] sm:gap-10"
    >
      <div className="flex items-end justify-between gap-4">
        {header}
        <ClayPauseButton
          isPlaying={isPlaying}
          onToggle={() => setIsPlaying(!isPlaying)}
        />
      </div>
      {children}
    </div>
  );
}

export default PausableClay;
