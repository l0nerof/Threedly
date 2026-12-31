"use client";

import MotionButton from "@/src/business/components/MotionButton";
import { useLiveDrawing } from "@/src/business/hooks/useLiveDrawing";
import { LiveTracks } from "@/src/business/utils/tracks/liveTracks";
import type { ReactNode } from "react";

type TrackSheetProps = {
  /** Tabs, one under another, each with `data-keys`: how much there is in it. */
  children: ReactNode;
};

/** The dope sheet of an animation editor around a list of tabs (`LiveTracks`). */
function TrackSheet({ children }: TrackSheetProps) {
  const hostRef = useLiveDrawing(LiveTracks);

  return (
    <div
      ref={hostRef}
      className="bg-surface relative overflow-hidden rounded-2xl border [--names:11rem] sm:[--names:14rem]"
    >
      <div className="flex h-10 border-b pointer-coarse:h-11">
        <div className="flex w-(--names) shrink-0 items-center border-r px-1.5 sm:px-2.5">
          <MotionButton />
        </div>
        <div
          data-ruler
          aria-hidden
          className="text-muted-foreground relative flex-1 font-mono text-xs"
        />
      </div>
      {children}
      <div
        data-head
        aria-hidden
        className="bg-primary pointer-events-none absolute inset-y-0 left-0 z-10 w-px"
      >
        <span className="bg-primary text-primary-foreground absolute top-2.5 left-1/2 min-w-7 -translate-x-1/2 rounded-sm px-1 text-center font-mono text-xs leading-5 font-medium tabular-nums pointer-coarse:top-3" />
      </div>
    </div>
  );
}

export default TrackSheet;
