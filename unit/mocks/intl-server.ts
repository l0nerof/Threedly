import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import { createTranslator } from "next-intl";

type Namespace =
  | "Catalog"
  | "Catalog.resultsArea"
  | "CategoryTiles"
  | "CreatorsCall"
  | "Designers.profile"
  | "FeaturedModels"
  | "Hero"
  | "ModelPage"
  | "ModelPage.files"
  | "PlanLimits"
  | "PopularDesigners";

/** `next-intl/server` with the real messages, for server components called directly. */
export function createIntlServerMock() {
  let requestLocale = "ua";

  return {
    getTranslations: async (
      scope: Namespace | { locale?: string; namespace: Namespace },
    ) => {
      const {
        locale = requestLocale,
        namespace,
      }: Exclude<typeof scope, string> =
        typeof scope === "string" ? { namespace: scope } : scope;

      return createTranslator({
        locale,
        messages: locale === "ua" ? ua : en,
        namespace,
      });
    },
    setRequestLocale: (locale: string) => {
      requestLocale = locale;
    },
  };
}
