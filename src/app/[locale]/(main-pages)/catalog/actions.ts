"use server";

import {
  CATALOG_PAGE_SIZE,
  catalogSortValues,
} from "@/src/business/constants/catalogConfig";
import { fetchSearchCategories } from "@/src/business/queries/searchCategories";
import type {
  CatalogFormatValue,
  CatalogModelsResult,
  CatalogPlanKey,
  CatalogSortValue,
  ModelDetails,
} from "@/src/business/types/catalog";
import { modelSearchFilters } from "@/src/business/utils/modelSearch";
import {
  resolveModelCoverImageUrl,
  resolveModelPreviewUrl,
} from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/server";
import { resolveAvatarPublicUrl } from "@/src/business/utils/supabase/storage";

const SORT_COLUMN: Record<
  CatalogSortValue,
  { column: string; ascending: boolean }[]
> = {
  curated: [
    { column: "is_featured", ascending: false },
    { column: "created_at", ascending: false },
  ],
  fresh: [{ column: "published_at", ascending: false }],
  downloads: [{ column: "download_count", ascending: false }],
};

/** PostgREST's answer to a page past the end. */
const RANGE_NOT_SATISFIABLE = "PGRST103";

const MODEL_LIST_SELECT =
  "id, slug, title_ua, title_en, description_ua, description_en, cover_image_path, preview_model_path, minimum_plan, file_format, download_count, is_featured, published_at";

const MODEL_DETAIL_SELECT =
  `${MODEL_LIST_SELECT}, file_size_bytes, polygon_count, creator:profiles!models_creator_id_fkey(id, username, avatar_path), category:categories(slug, name_ua, name_en)` as const;

type FilterParams = {
  search?: string;
  groups?: string[];
  categories?: string[];
  plans?: CatalogPlanKey[];
  formats?: CatalogFormatValue[];
};

type FetchCatalogModelsParams = FilterParams & {
  page: number;
  sort?: CatalogSortValue;
  /** Only the models of this designer. */
  creatorId?: string;
};

export async function fetchCatalogModels(
  params: FetchCatalogModelsParams,
): Promise<CatalogModelsResult> {
  const {
    page,
    sort = catalogSortValues[0],
    search,
    groups,
    categories,
    plans,
    formats,
    creatorId,
  } = params;
  const supabase = await createClient();

  const from = (page - 1) * CATALOG_PAGE_SIZE;
  const to = from + CATALOG_PAGE_SIZE - 1;

  let query = supabase
    .from("models")
    .select(MODEL_LIST_SELECT, { count: "exact" })
    .eq("status", "published")
    .range(from, to);

  if (creatorId) {
    query = query.eq("creator_id", creatorId);
  }

  for (const filter of await resolveSearchFilters(supabase, search)) {
    query = query.or(filter);
  }

  if (plans && plans.length > 0) {
    query = query.in("minimum_plan", plans);
  }

  if (formats && formats.length > 0) {
    query = query.in("file_format", formats);
  }

  const categoryIds = await resolveCategoryIds({
    categories,
    groups,
    supabase,
  });

  if (categoryIds) {
    if (categoryIds.length === 0) {
      return { models: [], page: 1, totalCount: 0 };
    }

    query = query.in("category_id", categoryIds);
  }

  for (const { column, ascending } of SORT_COLUMN[sort]) {
    query = query.order(column, { ascending });
  }

  // Models that sort equal could otherwise swap places between two pages: some
  // would show twice and some never.
  const { data, count, error } = await query.order("id");

  if (error?.code === RANGE_NOT_SATISFIABLE && page > 1) {
    return fetchCatalogModels({ ...params, page: 1 });
  }

  if (error) {
    throw new Error(error.message);
  }

  return {
    models:
      data?.map((model) => ({
        ...model,
        cover_image_path: resolveModelCoverImageUrl(model.cover_image_path),
        preview_model_path: resolveModelPreviewUrl(model.preview_model_path),
      })) ?? [],
    page,
    totalCount: count ?? 0,
  };
}

export async function fetchModelBySlug(
  slug: string,
): Promise<ModelDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("models")
    .select(MODEL_DETAIL_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return {
    ...data,
    cover_image_path: resolveModelCoverImageUrl(data.cover_image_path),
    preview_model_path: resolveModelPreviewUrl(data.preview_model_path),
    creator: data.creator
      ? {
          ...data.creator,
          avatar_path: resolveAvatarPublicUrl(data.creator.avatar_path),
        }
      : null,
  };
}

export async function fetchCatalogModelsCount({
  search,
  groups,
  categories,
  plans,
  formats,
}: FilterParams): Promise<number> {
  const supabase = await createClient();

  let query = supabase
    .from("models")
    .select("id", { count: "exact", head: true })
    .eq("status", "published");

  for (const filter of await resolveSearchFilters(supabase, search)) {
    query = query.or(filter);
  }

  if (plans && plans.length > 0) {
    query = query.in("minimum_plan", plans);
  }

  if (formats && formats.length > 0) {
    query = query.in("file_format", formats);
  }

  const categoryIds = await resolveCategoryIds({
    categories,
    groups,
    supabase,
  });

  if (categoryIds) {
    if (categoryIds.length === 0) {
      return 0;
    }

    query = query.in("category_id", categoryIds);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

type CatalogSupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function resolveSearchFilters(
  supabase: CatalogSupabaseClient,
  search: string | undefined,
): Promise<string[]> {
  if (!search) return [];

  return modelSearchFilters(search, await fetchSearchCategories(supabase));
}

async function resolveCategoryIds({
  categories,
  groups,
  supabase,
}: Pick<FilterParams, "categories" | "groups"> & {
  supabase: CatalogSupabaseClient;
}): Promise<string[] | null> {
  if (categories && categories.length > 0) {
    const { data: categoryRows, error } = await supabase
      .from("categories")
      .select("id")
      .in("slug", categories);

    if (error) {
      throw new Error(error.message);
    }

    return categoryRows?.map((row) => row.id) ?? [];
  }

  if (groups && groups.length > 0) {
    const { data: groupRows, error: groupError } = await supabase
      .from("category_groups")
      .select("id")
      .in("slug", groups);

    if (groupError) {
      throw new Error(groupError.message);
    }

    const groupIds = groupRows?.map((row) => row.id) ?? [];

    if (groupIds.length === 0) {
      return [];
    }

    const { data: categoryRows, error } = await supabase
      .from("categories")
      .select("id")
      .in("group_id", groupIds);

    if (error) {
      throw new Error(error.message);
    }

    return categoryRows?.map((row) => row.id) ?? [];
  }

  return null;
}
