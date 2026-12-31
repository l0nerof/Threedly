import { MetronomeArt } from "@/src/business/components/ClayArt";
import PlanBadge from "@/src/business/components/PlanBadge";
import {
  PLAN_METRONOMES,
  featureKeysByPlan,
  planKeys,
} from "@/src/business/constants/pricing";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

/** The plans side by side. Their rows line up, whatever the texts' lengths. */
function PricingCards() {
  const t = useTranslations("Pricing");

  return (
    <ul className="grid gap-5 lg:grid-cols-3 lg:gap-y-0">
      {planKeys.map((planKey) => {
        const isPopular = planKey === "pro";
        const titleId = `plan-${planKey}`;

        return (
          <li
            key={planKey}
            data-land
            className={cn(
              "bg-card inset-shadow-puff grid rounded-4xl border p-2 shadow-sm sm:max-lg:grid-cols-[2fr_3fr] lg:row-span-6 lg:grid-rows-subgrid",
              isPopular && "ring-primary shadow-md ring-3",
            )}
          >
            <div className="bg-muted grid h-44 place-items-center rounded-3xl sm:max-lg:h-auto">
              <MetronomeArt {...PLAN_METRONOMES[planKey]} />
            </div>
            <div className="grid p-4 lg:row-span-5 lg:grid-rows-subgrid">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  <h2 id={titleId} className="text-2xl sm:text-3xl">
                    {t(`plans.${planKey}.name`)}
                  </h2>
                  {isPopular && (
                    <PlanBadge
                      plan="pro"
                      label={t("plans.pro.badge")}
                      isSticker
                    />
                  )}
                </div>
                <p className="text-muted-foreground">
                  {t(`plans.${planKey}.description`)}
                </p>
              </div>
              <p className="text-muted-foreground mt-5">
                <span className="text-foreground text-6xl leading-none font-extrabold tracking-tighter">
                  {t(`plans.${planKey}.price`)}
                </span>{" "}
                {t("billingPeriod")}
              </p>
              <p className="mt-4 text-pretty">
                {t(`plans.${planKey}.summary`)}
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <p className="font-bold">{t("includesLabel")}</p>
                <ul className="flex flex-col gap-2">
                  {featureKeysByPlan[planKey].map((featureKey) => (
                    <li key={featureKey} className="flex gap-2.5">
                      <Check
                        aria-hidden
                        className="text-chart-4 mt-0.5 size-5 shrink-0"
                      />
                      {t(`plans.${planKey}.features.${featureKey}`)}
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                type="button"
                size="lg"
                variant={isPopular ? "default" : "outline"}
                aria-describedby={titleId}
                className="mt-7"
              >
                {t("cta")}
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default PricingCards;
