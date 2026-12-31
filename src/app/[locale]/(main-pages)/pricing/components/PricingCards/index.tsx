import HopTrack from "@/src/business/components/HopTrack";
import {
  PLAN_HOPS,
  featureKeysByPlan,
  planKeys,
} from "@/src/business/constants/pricing";
import { Badge } from "@/src/shared/components/Badge";
import { Button } from "@/src/shared/components/Button";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

/** The plans side by side. Their rows line up, whatever the texts' lengths. */
function PricingCards() {
  const t = useTranslations("Pricing");

  return (
    <ul className="bg-card grid overflow-hidden rounded-2xl border max-lg:divide-y lg:grid-cols-3 lg:divide-x">
      {planKeys.map((planKey) => {
        const isPopular = planKey === "pro";
        const titleId = `plan-${planKey}`;

        return (
          <li
            key={planKey}
            data-hop-card
            className="grid lg:row-span-6 lg:grid-rows-subgrid"
          >
            <HopTrack
              hops={PLAN_HOPS[planKey]}
              isAccent={isPopular}
              className="bg-stage h-52 border-b"
            />
            <div className="grid p-5 sm:p-6 lg:row-span-5 lg:grid-rows-subgrid">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  <h2 id={titleId} className="text-xl">
                    {t(`plans.${planKey}.name`)}
                  </h2>
                  {isPopular && <Badge>{t("plans.pro.badge")}</Badge>}
                </div>
                <p className="text-muted-foreground">
                  {t(`plans.${planKey}.description`)}
                </p>
              </div>
              <p className="text-muted-foreground mt-5">
                <span className="text-foreground text-5xl leading-none font-semibold tracking-tighter tabular-nums">
                  {t(`plans.${planKey}.price`)}
                </span>{" "}
                {t("billingPeriod")}
              </p>
              <p className="mt-4 text-pretty">
                {t(`plans.${planKey}.summary`)}
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <p className="text-sm font-medium">{t("includesLabel")}</p>
                <ul className="text-muted-foreground flex flex-col gap-2 text-sm">
                  {featureKeysByPlan[planKey].map((featureKey) => (
                    <li key={featureKey} className="flex gap-2.5">
                      <Check
                        aria-hidden
                        className="text-foreground mt-0.5 size-4 shrink-0"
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
