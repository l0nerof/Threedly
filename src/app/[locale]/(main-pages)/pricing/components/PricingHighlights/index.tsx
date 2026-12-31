import { highlightKeys } from "@/src/business/constants/pricing";
import { useTranslations } from "next-intl";

/** Whom each plan is for: one note under each card. */
function PricingHighlights() {
  const t = useTranslations("Pricing.highlights");

  return (
    <dl className="grid gap-y-5 lg:grid-cols-3">
      {highlightKeys.map((key) => (
        <div key={key} className="flex flex-col gap-1 px-5 sm:px-6">
          <dt className="text-sm font-medium">{t(`${key}.label`)}</dt>
          <dd className="text-muted-foreground text-sm text-pretty">
            {t(`${key}.value`)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default PricingHighlights;
