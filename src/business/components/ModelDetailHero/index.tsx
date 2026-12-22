import PlanBadge from "@/src/business/components/PlanBadge";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/** A longer one is set smaller, to leave the download on the first screen. */
const LONG_TITLE_LENGTH = 40;

type ModelDetailHeroProps = {
  title: string;
  description: string | null;
  plan: CatalogPlanKey;
  /** The cover, on its clay stage. */
  media: ReactNode;
  stageClassName?: string;
  files: ReactNode;
  /** Who made the model, how to get it and what it is. */
  children: ReactNode;
};

/** A model on its own page: the stage with the files under it, the rest beside. */
function ModelDetailHero({
  title,
  description,
  plan,
  media,
  stageClassName,
  files,
  children,
}: ModelDetailHeroProps) {
  const t = useTranslations("ModelPage.files");

  return (
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(24rem,1fr)] lg:grid-rows-[auto_1fr]">
      <div
        className={cn(
          "bg-muted ease-spring motion-safe:animate-in motion-safe:zoom-in-95 relative aspect-square w-full overflow-hidden rounded-3xl border shadow-md duration-500 sm:rounded-4xl md:aspect-4/3 lg:aspect-square lg:max-h-[min(38.75rem,100dvh-9rem)] lg:min-h-112",
          stageClassName,
        )}
      >
        {/* Seen behind a cover with a transparent background. */}
        <div
          aria-hidden
          className="from-surface motion-safe:animate-clay-light dark:from-foreground/25 absolute inset-x-[4%] bottom-0 h-3/5 bg-radial-[closest-side] to-transparent"
        />
        {media}
      </div>

      <div className="flex min-w-0 flex-col gap-5 lg:row-span-2">
        <div className="flex flex-col items-start gap-3">
          <PlanBadge plan={plan} label={PLAN_LABELS[plan]} isSticker />
          <h1
            className={cn(
              "leading-none text-balance wrap-anywhere",
              title.length > LONG_TITLE_LENGTH
                ? "text-3xl sm:text-4xl"
                : "text-4xl sm:text-5xl xl:text-6xl",
            )}
          >
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground max-w-prose text-base leading-relaxed text-pretty wrap-anywhere whitespace-pre-line sm:text-lg">
              {description}
            </p>
          ) : null}
        </div>
        {children}
      </div>

      <section className="flex min-w-0 flex-col gap-3">
        <h2 className="text-xl sm:text-2xl">{t("title")}</h2>
        {files}
      </section>
    </div>
  );
}

export default ModelDetailHero;
