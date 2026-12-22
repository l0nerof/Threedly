import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import { createTranslator } from "next-intl";

/** `next-intl/server` with the real messages, for server components called directly. */
export function createIntlServerMock() {
  return {
    getTranslations: async ({
      locale,
      namespace,
    }: {
      locale: string;
      namespace: "ModelPage" | "ModelPage.files";
    }) =>
      createTranslator({
        locale,
        messages: locale === "ua" ? ua : en,
        namespace,
      }),
    setRequestLocale: () => {},
  };
}
