import { fetchSearchCategories } from "@/src/business/queries/searchCategories";
import type {
  FoundCategory,
  FoundDesigner,
  FoundModel,
  SearchAnswer,
} from "@/src/business/types/search";
import {
  matchCategories,
  modelSearchFilters,
} from "@/src/business/utils/modelSearch";
import {
  resolveModelCoverImageUrl,
  resolveModelPreviewUrl,
} from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/client";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";

const CATEGORIES_SHOWN = 4;
const MODELS_SHOWN = 6;
const DESIGNERS_SHOWN = 3;

const CATEGORIES_STALE_MS = 5 * 60_000;

/** What a model's line in a list shows. */
export const MODEL_LINE_SELECT =
  "id, slug, title_ua, title_en, description_ua, description_en, cover_image_path, preview_model_path, minimum_plan, category:categories(slug, name_ua, name_en)";

async function findModels(
  text: string,
  categories: FoundCategory[],
  signal: AbortSignal,
): Promise<{ count: number; models: FoundModel[] }> {
  let query = createClient()
    .from("models")
    .select(MODEL_LINE_SELECT, { count: "exact" })
    .eq("status", "published");

  for (const filter of text ? modelSearchFilters(text, categories) : []) {
    query = query.or(filter);
  }

  const { count, data, error } = await query
    .order("download_count", { ascending: false })
    .order("id")
    .limit(MODELS_SHOWN)
    .abortSignal(signal);

  if (error) {
    throw new Error(error.message);
  }

  return {
    count: count ?? 0,
    models: data.map((model) => ({
      ...model,
      cover_image_path: resolveModelCoverImageUrl(model.cover_image_path),
      preview_model_path: resolveModelPreviewUrl(model.preview_model_path),
    })),
  };
}

async function findDesigners(
  text: string,
  signal: AbortSignal,
): Promise<FoundDesigner[]> {
  // The names are shown with an "@", which is not a part of them.
  const name = text.replace(/[^\p{L}\p{N}_-]/gu, "");
  if (!name) return [];

  const { data, error } = await createClient()
    .from("profiles")
    .select("id, username, avatar_path, bio")
    .eq("can_upload", true)
    // An underscore stands for any character in a pattern.
    .ilike("username", `%${name.replaceAll("_", "\\_")}%`)
    .order("username")
    .limit(DESIGNERS_SHOWN)
    .abortSignal(signal);

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

const searchCategoriesOptions = queryOptions({
  queryKey: ["search", "categories"],
  queryFn: () => fetchSearchCategories(createClient()),
  staleTime: CATEGORIES_STALE_MS,
});

/** Without a text it finds the fullest categories and the most popular models. */
export function searchOptions(text: string) {
  return queryOptions({
    queryKey: ["search", "answer", text],
    queryFn: async ({ client, signal }): Promise<SearchAnswer> => {
      const everyCategory = await client.fetchQuery(searchCategoriesOptions);
      const [{ count, models }, designers] = await Promise.all([
        findModels(text, everyCategory, signal),
        findDesigners(text, signal),
      ]);
      const filled = everyCategory.filter(({ modelsCount }) => modelsCount > 0);
      const matched = matchCategories(text, filled);
      const isFound = matched.length + count + designers.length > 0;

      return {
        text,
        // Where nothing is found they are a way on.
        categories: (text && isFound ? matched : filled).slice(
          0,
          CATEGORIES_SHOWN,
        ),
        models,
        modelsCount: count,
        designers,
      };
    },
    placeholderData: keepPreviousData,
    // Someone is waiting for it: an error with a button is better than silence.
    networkMode: "always",
    retry: 1,
  });
}
