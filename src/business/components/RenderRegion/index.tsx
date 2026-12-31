"use client";

import { useMotion } from "@/src/business/hooks/useMotion";
import { LiveRegion } from "@/src/business/utils/scene/liveRegion";
import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";
import { useEffect, useRef } from "react";

const HANDLES = [
  "-top-1 -left-1",
  "-top-1 -right-1",
  "-bottom-1 -left-1",
  "-right-1 -bottom-1",
];

type RenderRegionProps = {
  /** public/scenes/<scene>.webp, and its wires in <scene>-wire.webp. */
  scene: string;
  sizes: string;
  className?: string;
  /** How big the rendered part is. */
  regionClassName?: string;
  /** Where its middle is at first: shares of the width and of the height. */
  restX?: number;
  restY?: number;
  /** It goes over the picture by itself while nobody leads it. */
  isRoaming?: boolean;
  isPriority?: boolean;
};

/**
 * A scene in wires with a part of it rendered, like the render region of a 3D
 * editor. The region follows the pointer over the closest `data-region-track`,
 * or over the picture. It is a picture only: nothing in it can be pressed.
 */
function RenderRegion({
  scene,
  sizes,
  className,
  regionClassName = "h-4/5 w-2/5",
  restX = 0.5,
  restY = 0.5,
  isRoaming = false,
  isPriority = false,
}: RenderRegionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wiresRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<LiveRegion | null>(null);
  const { isCalm, isPlaying } = useMotion();

  useEffect(() => {
    const root = rootRef.current;
    const wires = wiresRef.current;
    const picture = pictureRef.current;
    const frame = frameRef.current;
    if (!root || !wires || !picture || !frame) return;
    const track = root.closest<HTMLElement>("[data-region-track]") ?? root;
    const region = new LiveRegion(
      { root, wires, picture, frame, track },
      { rest: { x: restX, y: restY }, isRoaming, isCalm },
    );
    regionRef.current = region;
    return () => {
      regionRef.current = null;
      region.destroy();
    };
  }, [isCalm, isRoaming, restX, restY]);

  useEffect(() => {
    regionRef.current?.setPlaying(isPlaying);
  }, [isPlaying, isCalm]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={cn("pointer-events-none overflow-hidden", className)}
    >
      <div
        ref={wiresRef}
        className="bg-stage-wire/50 absolute inset-0 mask-cover mask-center mask-no-repeat"
        style={{ maskImage: `url(/scenes/${scene}-wire.webp)` }}
      />
      <div ref={pictureRef} className="absolute inset-0">
        <Image
          src={`/scenes/${scene}.webp`}
          alt=""
          fill
          sizes={sizes}
          loading={isPriority ? "eager" : "lazy"}
          className="object-cover"
        />
      </div>
      <div
        ref={frameRef}
        className={cn(
          "border-primary absolute top-0 left-0 border-[1.5px]",
          regionClassName,
        )}
      >
        {HANDLES.map((handle) => (
          <span
            key={handle}
            className={cn("bg-primary absolute size-2", handle)}
          />
        ))}
      </div>
    </div>
  );
}

export default RenderRegion;
