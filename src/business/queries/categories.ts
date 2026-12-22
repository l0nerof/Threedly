import type { Category } from "@/src/business/types/category";
import { createClient } from "@/src/business/utils/supabase/server";
import { cache } from "react";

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
