import { fetchCatalogModelsCount } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import LimitCubes, { CubeSlot } from "@/src/business/components/LimitCubes";
import MotionButton from "@/src/business/components/MotionButton";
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
import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";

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
    <section
      aria-labelledby="plans-title"
      className="container flex flex-col gap-5"
    >
      <SectionHeading
        id="plans-title"
        title={t("title")}
        link={{ href: "/pricing", label: t("comparePlans") }}
      />
      <LimitCubes className="bg-surface overflow-hidden rounded-2xl border">
        <MotionButton className="absolute top-3 right-3 z-10" />
        <ul className="grid divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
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
              <li key={plan} data-land className="flex flex-col">
                <CubeSlot count={limit} className="bg-studio h-52 border-b" />
                <div className="flex flex-col gap-4 p-5">
                  <div className="flex min-h-6 items-center justify-between gap-3">
                    <h3 className="text-lg leading-none font-semibold tracking-tight">
                      {PLAN_LABELS[plan]}
                    </h3>
                    {isCurrent && (
                      <PlanBadge plan={plan} label={t("current")} />
                    )}
                  </div>
                  <p className="text-muted-foreground flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-foreground text-5xl leading-none font-semibold tracking-tighter tabular-nums">
                      {limit}
                    </span>{" "}
                    {t("downloads", { form: pluralForm(limit, locale) })}
                  </p>
                  <ul className="text-muted-foreground flex flex-col gap-1.5 text-sm">
                    {facts.map((fact) => (
                      <li key={fact} className="flex gap-2">
                        <Check
                          aria-hidden
                          className="text-foreground mt-0.5 size-4 shrink-0"
                        />
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </LimitCubes>
      <div className="text-muted-foreground grid gap-x-8 gap-y-2 text-sm text-pretty md:auto-cols-fr md:grid-flow-col">
        {!viewer && <p>{t("notes.account")}</p>}
        <p>{t("notes.limit")}</p>
      </div>
    </section>
  );
}

export default PlanLimits;
