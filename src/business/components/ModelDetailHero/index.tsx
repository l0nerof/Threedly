import PlanBadge from "@/src/business/components/PlanBadge";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ModelDetailHeroProps = {
  title: string;
  description: string | null;
  plan: CatalogPlanKey;
  /** The model in 3D, or its cover. */
  media: ReactNode;
  mediaClassName?: string;
  /** Where the model is in the catalog. */
  path?: ReactNode;
  files: ReactNode;
  /** Who made the model, how to get it and what it is. */
  children: ReactNode;
};

/** A model on its own page: a viewport, and an inspector beside it. */
function ModelDetailHero({
  title,
  description,
  plan,
  media,
  mediaClassName,
  path,
  files,
  children,
}: ModelDetailHeroProps) {
  const t = useTranslations("ModelPage.files");

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div
        className={cn(
          "bg-studio relative h-[min(28rem,70svh)]",
          mediaClassName,
        )}
      >
        {media}
      </div>

      <div className="min-w-0 divide-y border-t lg:border-t-0 lg:border-l">
        <div className="flex flex-col gap-3 p-5 sm:p-6">
          {path}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl leading-tight text-balance wrap-anywhere sm:text-3xl">
              {title}
            </h1>
            <PlanBadge
              plan={plan}
              label={PLAN_LABELS[plan]}
              className="mt-1.5"
            />
          </div>
          {description ? (
            <p className="text-muted-foreground max-w-prose text-pretty wrap-anywhere whitespace-pre-line">
              {description}
            </p>
          ) : null}
        </div>
        {children}
        <section className="flex min-w-0 flex-col gap-3 p-5 sm:p-6">
          <h2 className="text-sm">{t("title")}</h2>
          {files}
        </section>
      </div>
    </div>
  );
}

export default ModelDetailHero;
