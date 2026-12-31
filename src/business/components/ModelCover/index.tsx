"use client";

import type { CoverStage } from "@/src/business/utils/stage/coverStage";
import { cn } from "@/src/shared/utils/cn";
import Image from "next/image";
import { type ComponentProps, useEffect, useRef } from "react";

/** How long the pointer has to stay for the model to load (ms). */
const HOVER_DELAY = 90;

type ModelCoverProps = Pick<
  ComponentProps<typeof Image>,
  "alt" | "loading" | "sizes" | "src"
> & {
  className?: string;
  /** The model's GLB: with it the cover turns after the pointer. */
  previewUrl?: string | null;
};

/** A model's cover. The pointer over its card turns the model around. */
function ModelCover({ alt, className, previewUrl, ...image }: ModelCoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    // The link of a card covers all of it, so the card hears the pointer.
    const card = host?.closest<HTMLElement>("article") ?? host;
    if (!host || !card || !previewUrl) return;

    let live: CoverStage | null = null;
    let timer = 0;
    let visit = 0;
    let startX = 0;
    let x = 0;

    const follow = () => live?.turn((x - startX) / host.clientWidth);
    const open = async (own: number) => {
      const [{ CoverStage }, { loadModel }] = await Promise.all([
        import("@/src/business/utils/stage/coverStage"),
        import("@/src/business/utils/stage/loadModel"),
      ]);
      const model = await loadModel(previewUrl);
      if (own !== visit) return;
      startX = x;
      live = new CoverStage(host, model);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      visit += 1;
      const own = visit;
      // Without WebGL or the file, the cover just stays a picture.
      timer = window.setTimeout(() => open(own).catch(() => {}), HOVER_DELAY);
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      follow();
    };
    const leave = () => {
      window.clearTimeout(timer);
      visit += 1;
      live?.leave();
      live = null;
    };

    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    return () => {
      window.clearTimeout(timer);
      visit += 1;
      live?.close();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    };
  }, [previewUrl]);

  return (
    <div ref={ref} className="group/cover absolute inset-0">
      <Image
        {...image}
        alt={alt}
        fill
        className={cn(
          "object-cover group-data-live/cover:invisible",
          className,
        )}
      />
    </div>
  );
}

export default ModelCover;
