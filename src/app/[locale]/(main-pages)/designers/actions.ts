"use server";

import {
  DESIGNERS_PAGE_SIZE,
  DESIGNER_COVERS_COUNT,
} from "@/src/business/constants/designersConfig";
import type {
  DesignerLevel,
  DesignerProfile,
  DesignerSortValue,
  DesignersResult,
} from "@/src/business/types/designer";
import { resolveModelCoverImageUrl } from "@/src/business/utils/modelUpload";
import { createClient } from "@/src/business/utils/supabase/server";
import { resolveAvatarPublicUrl } from "@/src/business/utils/supabase/storage";

const DESIGNER_SELECT = "id, username, bio, avatar_path, plan_key, created_at";

type FilterParams = {
  search?: string;
  groups?: string[];
  levels?: DesignerLevel[];
};

type FetchDesignersParams = FilterParams & {
  page: number;
  sort?: DesignerSortValue;
};

type DesignersSupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** What a designer has published. */
type DesignerModels = {
  /** The most downloaded first. */
  covers: string[];
  downloadCount: number;
};

const NO_MODELS: DesignerModels = { covers: [], downloadCount: 0 };

/** What the sorts compare, the highest first. The query sorts by the date. */
const SORT_SCORE: Record<DesignerSortValue, (of: DesignerModels) => number> = {
  popular: ({ downloadCount }) => downloadCount,
  models: ({ covers }) => covers.length,
  newest: () => 0,
};

function buildQuery(
  supabase: DesignersSupabaseClient,
  { search, levels }: FilterParams,
  designerIds: string[] | null,
  { isCountOnly = false } = {},
) {
  let query = supabase
    .from("profiles")
    .select(DESIGNER_SELECT, { count: "exact", head: isCountOnly })
    .eq("can_upload", true);

  if (search) {
    // The names are shown with an "@", which is not a part of them.
    const safe = search.replace(/[@,()]/g, " ").trim();
    if (safe) {
      query = query.ilike("username", `%${safe}%`);
    }
  }

  if (levels && levels.length > 0) {
    query = query.in("plan_key", levels);
  }

  if (designerIds) {
    query = query.in("id", designerIds);
  }

  return query;
}

async function fetchPublishedModels(
  supabase: DesignersSupabaseClient,
  designerIds: string[],
): Promise<Map<string, DesignerModels>> {
  if (designerIds.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from("models")
    .select("creator_id, cover_image_path, download_count")
    .in("creator_id", designerIds)
    .eq("status", "published")
    .order("download_count", { ascending: false })
    .order("id");

  if (error) {
    throw new Error(error.message);
  }

  const modelsByDesigner = new Map<string, DesignerModels>();

  for (const { creator_id, cover_image_path, download_count } of data) {
    if (!creator_id) continue;

    const { covers, downloadCount } =
      modelsByDesigner.get(creator_id) ?? NO_MODELS;
    modelsByDesigner.set(creator_id, {
      covers: [...covers, cover_image_path],
      downloadCount: downloadCount + download_count,
    });
  }

  return modelsByDesigner;
}

async function resolveDesignerIdsByGroups(
  supabase: DesignersSupabaseClient,
  groups?: string[],
): Promise<string[] | null> {
  if (!groups || groups.length === 0) {
    return null;
  }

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

  const { data: categoryRows, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .in("group_id", groupIds);

  if (categoryError) {
    throw new Error(categoryError.message);
  }

  const categoryIds = categoryRows?.map((row) => row.id) ?? [];

  if (categoryIds.length === 0) {
    return [];
  }

  const { data: modelRows, error: modelsError } = await supabase
    .from("models")
    .select("creator_id")
    .in("category_id", categoryIds)
    .eq("status", "published");

  if (modelsError) {
    throw new Error(modelsError.message);
  }

  return Array.from(
    new Set(
      (modelRows ?? [])
        .map((model) => model.creator_id)
        .filter((creatorId): creatorId is string => Boolean(creatorId)),
    ),
  );
}

export async function fetchDesigners({
  page,
  sort = "popular",
  groups,
  ...filters
}: FetchDesignersParams): Promise<DesignersResult> {
  const supabase = await createClient();
  const designerIds = await resolveDesignerIdsByGroups(supabase, groups);

  if (designerIds?.length === 0) {
    return { designers: [], page: 1, totalCount: 0 };
  }

  const { data, count, error } = await buildQuery(
    supabase,
    filters,
    designerIds,
  )
    .order("created_at", { ascending: false })
    // Designers that sort equal could otherwise swap places between two pages:
    // some would show twice and some never.
    .order("id");

  if (error) {
    throw new Error(error.message);
  }

  const published = await fetchPublishedModels(
    supabase,
    data.map(({ id }) => id),
  );
  const modelsOf = (id: string) => published.get(id) ?? NO_MODELS;
  const score = SORT_SCORE[sort];
  const sorted = data.toSorted(
    (left, right) => score(modelsOf(right.id)) - score(modelsOf(left.id)),
  );
  const start = (page - 1) * DESIGNERS_PAGE_SIZE;
  const isPastTheEnd = start >= sorted.length;
  const from = isPastTheEnd ? 0 : start;

  return {
    designers: sorted
      .slice(from, from + DESIGNERS_PAGE_SIZE)
      .map((designer) => {
        const { covers } = modelsOf(designer.id);

        return {
          ...designer,
          avatar_path: resolveAvatarPublicUrl(designer.avatar_path),
          model_count: covers.length,
          covers: covers
            .slice(0, DESIGNER_COVERS_COUNT)
            .map(resolveModelCoverImageUrl),
        };
      }),
    page: isPastTheEnd ? 1 : page,
    totalCount: count ?? 0,
  };
}

export async function fetchDesignersCount({
  groups,
  ...filters
}: FilterParams): Promise<number> {
  const supabase = await createClient();
  const designerIds = await resolveDesignerIdsByGroups(supabase, groups);

  if (designerIds?.length === 0) {
    return 0;
  }

  const { count, error } = await buildQuery(supabase, filters, designerIds, {
    isCountOnly: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

/** Null for an unknown name and for those who may not publish. */
export async function fetchDesignerByUsername(
  username: string,
): Promise<DesignerProfile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select(DESIGNER_SELECT)
    .eq("username", username)
    .eq("can_upload", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (
    data && { ...data, avatar_path: resolveAvatarPublicUrl(data.avatar_path) }
  );
}
