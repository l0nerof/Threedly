"use client";

import { useLiveDrawing } from "@/src/business/hooks/useLiveDrawing";
import { LiveHops } from "@/src/business/utils/hops/liveHops";
import { cn } from "@/src/shared/utils/cn";

type HopTrackProps = {
  /** In the same time: the more, the faster the pace. */
  hops: number;
  /** In the site's accent colour. */
  isAccent?: boolean;
  className?: string;
};

/**
 * A pace as an animator sees it: a cube hopping over a timeline. The pointer
 * over the closest `data-hop-card` moves the playhead.
 */
function HopTrack({ className, hops, isAccent = false }: HopTrackProps) {
  const hostRef = useLiveDrawing(LiveHops);

  return (
    <div
      ref={hostRef}
      aria-hidden
      data-hops={hops}
      data-accent={isAccent ? "" : undefined}
      className={cn("relative", className)}
    />
  );
}

export default HopTrack;
