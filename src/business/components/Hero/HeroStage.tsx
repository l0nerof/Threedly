"use client";

import ClayPauseButton from "@/src/business/components/ClayPauseButton";
import ClayPebble from "@/src/business/components/ClayPebble";
import ClayPicture from "@/src/business/components/ClayPicture";
import { type CategoryClay, DEFAULT_CLAY } from "@/src/business/constants/clay";
import { FLOATERS, FloatingClay } from "@/src/business/utils/clay/floatingClay";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { cn } from "@/src/shared/utils/cn";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import HeroFigure from "./HeroFigure";

/** Rolled by hand: no two are alike. */
const BUTTON_OUTLINES = [
  "rounded-[26px_32px_24px_30px/30px_24px_32px_26px]",
  "rounded-[32px_24px_30px_26px/24px_32px_26px_30px]",
  "rounded-[24px_30px_26px_32px/32px_26px_30px_24px]",
  "rounded-[30px_26px_32px_24px/26px_30px_24px_32px]",
];

export type StageCategory = {
  slug: string;
  label: string;
  /** How many models it has, in words. */
  count: string;
  clay: CategoryClay;
};

type HeroStageProps = {
  /** None when they cannot be read: the stage shows a sofa then. */
  categories: StageCategory[];
};

/** Living clay with a figure of the picked category on a turntable. */
function HeroStage({ categories }: HeroStageProps) {
  const t = useTranslations("Hero.stage");
  const sceneRef = useRef<HTMLDivElement>(null);
  const clayRef = useRef<HTMLDivElement>(null);
  const floatingClayRef = useRef<FloatingClay | null>(null);
  const isStill = usePrefersReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [pickedSlug, setPickedSlug] = useState(categories[0]?.slug);
  const picked = categories.find(({ slug }) => slug === pickedSlug);
  const clay = picked?.clay ?? DEFAULT_CLAY;

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !clayRef.current) return;

    const floatingClay = new FloatingClay(
      {
        root: scene,
        clay: clayRef.current,
        pebbles: [...scene.querySelectorAll<HTMLElement>("[data-shape]")],
        track: scene.closest("section") ?? scene,
      },
      isStill,
    );
    floatingClayRef.current = floatingClay;

    return () => {
      floatingClayRef.current = null;
      floatingClay.destroy();
    };
  }, [isStill]);

  useEffect(() => {
    floatingClayRef.current?.setPlaying(isPlaying);
  }, [isPlaying, isStill]);

  const pick = (slug: string) => {
    if (slug === pickedSlug) return;
    setPickedSlug(slug);
    floatingClayRef.current?.thump();
  };

  const pebbles = (layer: "back" | "front") =>
    FLOATERS.map(
      (floater, index) =>
        floater.layer === layer && <ClayPebble key={index} pebble={floater} />,
    );

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <div className="relative aspect-square md:aspect-16/10 lg:aspect-32/23">
        <div
          ref={sceneRef}
          aria-hidden
          data-paused={isPlaying ? undefined : ""}
          className="pointer-events-none absolute inset-0 origin-[50%_85%]"
        >
          {pebbles("back")}
          <div
            ref={clayRef}
            className={cn(
              "clay-mass motion-safe:animate-clay-breathe absolute inset-0 transition-colors duration-500 will-change-transform",
              clay.tone,
            )}
          />
          <div className="from-clay-light/70 via-clay-light/40 absolute inset-x-[6%] bottom-[2%] h-[52%] bg-radial-[closest-side] via-45% to-transparent" />
          {pebbles("front")}
        </div>

        <HeroFigure clay={clay} isTurning={isPlaying} />

        <ClayPauseButton
          isPlaying={isPlaying}
          onToggle={() => setIsPlaying(!isPlaying)}
          className="absolute top-3.5 right-3.5 md:top-5 md:right-5"
        />
        {picked && (
          <Button
            asChild
            variant="outline"
            className="absolute right-3.5 bottom-3.5 md:right-5 md:bottom-5"
          >
            <Link href={`/catalog?category=${picked.slug}`}>
              {t("open", { category: picked.label })}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
      </div>

      {categories.length > 1 && (
        <div
          role="group"
          aria-label={t("label")}
          className="relative grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
        >
          {categories.map(({ clay: ownClay, count, label, slug }, index) => (
            <button
              key={slug}
              type="button"
              aria-pressed={slug === pickedSlug}
              onClick={() => pick(slug)}
              className={cn(
                "inset-shadow-puff ease-spring motion-safe:hover:animate-clay-squish aria-pressed:inset-shadow-pressed focus-visible:ring-ring/50 aria-pressed:ring-foreground flex min-h-16 min-w-0 origin-bottom cursor-pointer items-center gap-2 p-1.5 pr-2 text-left shadow-xs transition-[translate,rotate,scale,box-shadow] duration-400 outline-none focus-visible:ring-6 active:scale-95 active:duration-100 active:ease-out aria-pressed:translate-y-px aria-pressed:ring-3 motion-safe:not-aria-pressed:hover:-translate-y-0.75 motion-safe:not-aria-pressed:hover:-rotate-1 max-[360px]:pl-3.5",
                BUTTON_OUTLINES[index % BUTTON_OUTLINES.length],
                ownClay.tone,
              )}
            >
              <span className="bg-surface/50 dark:bg-clay-shade/25 relative size-11 shrink-0 overflow-hidden rounded-2xl max-[360px]:hidden 2xl:size-13">
                <ClayPicture
                  figure={ownClay.figure}
                  sizes="96px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm leading-tight font-semibold sm:text-base">
                  {label}
                </span>
                <span className="block text-sm">{count}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default HeroStage;
