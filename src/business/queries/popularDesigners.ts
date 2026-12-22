import { fetchDesigners } from "@/src/app/[locale]/(main-pages)/designers/actions";
import type { Designer } from "@/src/business/types/designer";
import { resolveModelCoverImageUrl } from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/server";

const POPULAR_DESIGNERS_COUNT = 6;
const COVERS_COUNT = 3;

export type PopularDesigner = Designer & {
  /** Of the designer's most downloaded models. */
  covers: string[];
};

/** The designers whose published models are downloaded the most. */
export async function fetchPopularDesigners(): Promise<PopularDesigner[]> {
  const { designers } = await fetchDesigners({ page: 1, sort: "popular" });
  const popular = designers
    .filter(({ model_count }) => model_count > 0)
    .slice(0, POPULAR_DESIGNERS_COUNT);

  if (popular.length === 0) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("models")
    .select("creator_id, cover_image_path")
    .in(
      "creator_id",
      popular.map(({ id }) => id),
    )
    .eq("status", "published")
    .order("download_count", { ascending: false })
    .order("id");

  if (error) {
    throw new Error(error.message);
  }

  return popular.map((designer) => ({
    ...designer,
    covers: data
      .filter((model) => model.creator_id === designer.id)
      .slice(0, COVERS_COUNT)
      .map((model) => resolveModelCoverImageUrl(model.cover_image_path)),
  }));
}
