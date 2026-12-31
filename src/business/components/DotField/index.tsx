"use client";

import { useLiveDrawing } from "@/src/business/hooks/useLiveDrawing";
import { LiveDots } from "@/src/business/utils/dots/liveDots";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type DotFieldProps = {
  className?: string;
  /** Changes with the nodes in it: they are read from the page. */
  nodesKey?: string;
  children?: ReactNode;
};

/** The dotted canvas of a node editor behind its children (`LiveDots`). */
function DotField({ children, className, nodesKey }: DotFieldProps) {
  const hostRef = useLiveDrawing(LiveDots, nodesKey);

  return (
    <div ref={hostRef} className={cn("relative isolate", className)}>
      {children}
    </div>
  );
}

export default DotField;
