import { intlLocale } from "@/src/business/utils/intlLocale";

/** "January 1" and «1 січня», or "Jan 1" and «1 січ.», as the day is in UTC. */
export function formatDay(
  date: Date,
  locale: string,
  month: "long" | "short" = "long",
) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month,
    timeZone: "UTC",
  }).format(date);
}
