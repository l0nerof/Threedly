"use client";

import { useLiveDrawing } from "@/src/business/hooks/useLiveDrawing";
import { LiveBox } from "@/src/business/utils/box/liveBox";
import { cn } from "@/src/shared/utils/cn";

type BoundingBoxProps = {
  /** Its edges have come apart: something broke. */
  isBroken?: boolean;
  className?: string;
};

/**
 * The box of an object that is not there. It turns after the pointer over the
 * closest `data-box-track`.
 */
function BoundingBox({ className, isBroken = false }: BoundingBoxProps) {
  const hostRef = useLiveDrawing(LiveBox);

  return (
    <div
      ref={hostRef}
      aria-hidden
      data-broken={isBroken ? "" : undefined}
      className={cn("relative", className)}
    />
  );
}

export default BoundingBox;
