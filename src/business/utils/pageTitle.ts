import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

type PageProps = { params: Promise<{ locale: string }> };

/** `generateMetadata` for a page that only needs the title its texts have. */
export function pageTitle(namespace: string) {
  return async ({ params }: PageProps): Promise<Metadata> => {
    const { locale } = await params;

    if (!isLocaleCode(locale)) {
      return {};
    }

    const t = await getTranslations({ locale, namespace });

    return { title: `${t("title")} - Threedly` };
  };
}
