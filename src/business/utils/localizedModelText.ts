import { LocaleCode } from "@/src/business/constants/localization";
import type { CatalogModel } from "@/src/business/types/catalog";
import { fixApostrophes } from "@/src/business/utils/fixApostrophes";

/** A model's title and description in the reader's language. */
export function localizedModelText(
  model: Pick<
    CatalogModel,
    "description_en" | "description_ua" | "title_en" | "title_ua"
  >,
  locale: string,
): { title: string; description: string | null } {
  const [title, description] =
    locale === LocaleCode.Ukrainian
      ? [model.title_ua, model.description_ua]
      : [model.title_en, model.description_en];

  return {
    title: fixApostrophes(title),
    description: description && fixApostrophes(description),
  };
}
