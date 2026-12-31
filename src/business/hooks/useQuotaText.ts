import { downloadsMonth } from "@/src/business/utils/downloadsMonth";
import { formatDay } from "@/src/business/utils/formatDay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";

/** Says how many downloads are left this month, or when there will be more. */
export function useQuotaText() {
  const t = useTranslations("Downloads.note");
  const locale = useLocale();

  return (left: number, limit: number) =>
    left > 0
      ? t("left", { left, limit, form: pluralForm(limit, locale) })
      : t("limit", { limit, date: formatDay(downloadsMonth().end, locale) });
}
