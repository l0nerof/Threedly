import type { CatalogModel } from "@/src/business/types/catalog";
import {
  resolveModelCoverImageUrl,
  resolveModelPreviewUrl,
} from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/server";

/** Two full rows of the home page's grid. */
const FEATURED_LIMIT = 8;

export async function fetchFeaturedModels(): Promise<CatalogModel[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("models")
    .select(
      "id, slug, title_ua, title_en, description_ua, description_en, cover_image_path, preview_model_path, minimum_plan, file_format, download_count, is_featured, published_at",
    )
    .eq("status", "published")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(FEATURED_LIMIT);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((model) => ({
    ...model,
    cover_image_path: resolveModelCoverImageUrl(model.cover_image_path),
    preview_model_path: resolveModelPreviewUrl(model.preview_model_path),
  }));
}
