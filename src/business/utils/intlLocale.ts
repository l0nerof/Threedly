import { LocaleCode } from "@/src/business/constants/localization";

/** For `Intl`, which does not know our "ua" as a language. */
export function intlLocale(locale: string): string {
  return locale === LocaleCode.Ukrainian ? "uk-UA" : "en-US";
}
