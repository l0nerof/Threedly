import { fetchCatalogModelsCount } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import PlanBadge from "@/src/business/components/PlanBadge";
import SectionHeading from "@/src/business/components/SectionHeading";
import type { LocaleCode } from "@/src/business/constants/localization";
import {
  PLAN_LABELS,
  PLAN_MONTHLY_DOWNLOADS,
  marketplacePlanKeys,
} from "@/src/business/constants/plans";
import { fetchViewer } from "@/src/business/queries/viewer";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { cn } from "@/src/shared/utils/cn";
import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";

/** Lumps of clay by the plan's name: one more for every step up. */
const PLAN_LUMPS = ["bg-chart-1 h-5", "bg-chart-2 h-6.5", "bg-chart-3 h-8"];

type PlanLimitsProps = {
  locale: LocaleCode;
};

/** How many models each plan opens: a higher one has those of the lower too. */
async function fetchOpenModelsCounts() {
  const counts = await Promise.all(
    marketplacePlanKeys.map((plan) =>
      fetchCatalogModelsCount({ plans: [plan] }),
    ),
  );

  return counts.map((_, index) =>
    counts.slice(0, index + 1).reduce((total, count) => total + count, 0),
  );
}

async function PlanLimits({ locale }: PlanLimitsProps) {
  const [t, openModelsCounts, viewer] = await Promise.all([
    getTranslations("PlanLimits"),
    loadOrNull("the plans' models", fetchOpenModelsCounts()),
    loadOrNull("the viewer", fetchViewer()),
  ]);
  const total = openModelsCounts?.at(-1);

  return (
    <section aria-labelledby="plans-title" className="flex flex-col gap-5">
      <SectionHeading
        id="plans-title"
        title={t("title")}
        link={{ href: "/pricing", label: t("comparePlans") }}
      />
      <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
        {marketplacePlanKeys.map((plan, index) => {
          const isCurrent = viewer?.plan_key === plan;
          const limit = PLAN_MONTHLY_DOWNLOADS[plan];
          const facts = [
            t(`access.${plan}`),
            openModelsCounts &&
              total &&
              t("available", {
                available: openModelsCounts[index],
                total,
                form: pluralForm(total, locale),
              }),
          ].filter(Boolean);

          return (
            <li
              key={plan}
              data-land
              className={cn(
                "bg-card inset-shadow-puff flex flex-col gap-4 rounded-4xl border p-5.5 shadow-xs",
                isCurrent && "ring-primary shadow-md ring-3",
              )}
            >
              <div className="flex min-h-8 items-center justify-between gap-3">
                <h3 className="text-2xl leading-none font-extrabold tracking-tight">
                  {PLAN_LABELS[plan]}
                </h3>
                {isCurrent ? (
                  <PlanBadge plan={plan} label={t("current")} isSticker />
                ) : (
                  <div aria-hidden className="flex items-end gap-1">
                    {PLAN_LUMPS.slice(0, index + 1).map((lump) => (
                      <span
                        key={lump}
                        className={cn(
                          "inset-shadow-puff w-5.5 rounded-[55%_45%_50%_50%/60%_60%_40%_40%]",
                          lump,
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-muted-foreground flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-foreground text-7xl leading-none font-extrabold tracking-tighter">
                  {limit}
                </span>{" "}
                {t("downloads", { form: pluralForm(limit, locale) })}
              </p>
              <ul className="flex flex-col gap-2">
                {facts.map((fact) => (
                  <li key={fact} className="flex gap-2.5">
                    <Check
                      aria-hidden
                      className="text-chart-4 mt-0.5 size-5 shrink-0"
                    />
                    {fact}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <div className="bg-muted text-muted-foreground grid gap-x-8 gap-y-3 rounded-3xl px-5.5 py-4.5 text-pretty md:auto-cols-fr md:grid-flow-col">
        {!viewer && <p>{t("notes.account")}</p>}
        <p>{t("notes.limit")}</p>
      </div>
    </section>
  );
}

export default PlanLimits;
