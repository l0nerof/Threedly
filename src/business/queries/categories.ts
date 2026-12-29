import type { LocaleCode } from "@/src/business/constants/localization";
import type {
  Category,
  CategoryGroupOption,
} from "@/src/business/types/category";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { createClient } from "@/src/business/utils/supabase/server";
import { cache } from "react";

/** Every group with its categories, and which of those have published models. */
export async function fetchCategoryGroups(
  locale: LocaleCode,
): Promise<CategoryGroupOption[]> {
  const supabase = await createClient();

  // One published model per category is enough to know it is not empty.
  const { data, error } = await supabase
    .from("category_groups")
    .select(
      "id, slug, name_ua, name_en, sort_order, categories(id, slug, name_ua, name_en, sort_order, is_featured, models(id))",
    )
    .eq("categories.models.status", "published")
    .limit(1, { referencedTable: "categories.models" })
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return mapCategoryGroupRowsToOptions(data, locale);
}

export type CategoryWithCount = Category & { modelsCount: number };

/** Categories with published models, the fullest first. */
export const fetchCategoriesWithModels = cache(
  async (): Promise<CategoryWithCount[]> => {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("categories")
      .select("slug, name_ua, name_en, models(count)")
      .eq("models.status", "published")
      .order("sort_order")
      .order("slug");

    if (error) {
      throw new Error(error.message);
    }

    return data
      .map(({ models, ...category }) => ({
        ...category,
        modelsCount: models[0]?.count ?? 0,
      }))
      .filter(({ modelsCount }) => modelsCount > 0)
      .sort((left, right) => right.modelsCount - left.modelsCount);
  },
);
