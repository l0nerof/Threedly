import { LocaleCode } from "@/src/business/constants/localization";

/**
 * The form of a noun after a number, for a `select` in a message. The message's
 * own `plural` would count in the browser's language: our locale is "ua", and
 * the language's code is "uk".
 */
export function pluralForm(count: number, locale: string): Intl.LDMLPluralRule {
  const language = locale === LocaleCode.Ukrainian ? "uk" : locale;

  return new Intl.PluralRules(language).select(count);
}
