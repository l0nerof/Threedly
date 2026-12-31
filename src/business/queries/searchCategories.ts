import type { Database } from "@/src/business/types/database.generated";
import type { FoundCategory } from "@/src/business/types/search";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Every category, the fullest first. For the server and for the browser. */
export async function fetchSearchCategories(
  supabase: SupabaseClient<Database>,
): Promise<FoundCategory[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(
      "id, slug, name_ua, name_en, group:category_groups(name_ua, name_en), models(count)",
    )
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
    .sort((left, right) => right.modelsCount - left.modelsCount);
}
