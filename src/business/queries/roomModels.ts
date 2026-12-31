import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { resolveModelCoverImageUrl } from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/server";

export type RoomModel = {
  slug: string;
  title_ua: string;
  title_en: string;
  minimum_plan: CatalogPlanKey;
  cover_image_path: string;
  /** Null once the designer's account is gone. */
  creator: { username: string } | null;
};

/** The published ones of the models that stand in a room. */
export async function fetchRoomModels(slugs: string[]): Promise<RoomModel[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("models")
    .select(
      "slug, title_ua, title_en, minimum_plan, cover_image_path, creator:profiles!models_creator_id_fkey(username)",
    )
    .eq("status", "published")
    .in("slug", slugs);

  if (error) {
    throw new Error(error.message);
  }

  return data.map((model) => ({
    ...model,
    cover_image_path: resolveModelCoverImageUrl(model.cover_image_path),
  }));
}
