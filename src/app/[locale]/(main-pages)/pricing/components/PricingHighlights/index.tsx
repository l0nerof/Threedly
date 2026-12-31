import { highlightKeys } from "@/src/business/constants/pricing";
import { useTranslations } from "next-intl";

/** Whom each plan is for: one note under each card. */
function PricingHighlights() {
  const t = useTranslations("Pricing.highlights");

  return (
    <dl
      data-land
      className="bg-muted grid gap-x-5 gap-y-5 rounded-3xl py-5 lg:grid-cols-3"
    >
      {highlightKeys.map((key) => (
        <div key={key} className="flex flex-col gap-1 px-6">
          <dt className="font-bold">{t(`${key}.label`)}</dt>
          <dd className="text-muted-foreground text-pretty">
            {t(`${key}.value`)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default PricingHighlights;
