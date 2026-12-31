import { intlLocale } from "@/src/business/utils/intlLocale";

/** "January 1" and «1 січня», as the day is in UTC. */
export function formatDay(date: Date, locale: string) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}
