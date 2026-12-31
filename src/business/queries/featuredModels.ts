import {
  MODEL_CARD_SELECT,
  resolveModelCard,
} from "@/src/business/queries/modelCards";
import type { CatalogModel } from "@/src/business/types/catalog";
import { createClient } from "@/src/business/utils/supabase/server";

/** Two full rows of the home page's grid. */
const FEATURED_LIMIT = 8;

export async function fetchFeaturedModels(): Promise<CatalogModel[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("models")
    .select(MODEL_CARD_SELECT)
    .eq("status", "published")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(FEATURED_LIMIT);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(resolveModelCard);
}
