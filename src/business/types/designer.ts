import { marketplacePlanKeys } from "@/src/business/constants/plans";
import type { Tables } from "@/src/business/types/database.generated";

export const designerLevelValues = marketplacePlanKeys;

export type DesignerLevel = Tables<"profiles">["plan_key"];

export type DesignerSortValue = "popular" | "newest" | "models";

export const designerSortValues: readonly DesignerSortValue[] = [
  "popular",
  "newest",
  "models",
];

export type DesignerProfile = Pick<
  Tables<"profiles">,
  "avatar_path" | "bio" | "created_at" | "id" | "plan_key" | "username"
>;

export type Designer = DesignerProfile & {
  model_count: number;
  /** Of the most downloaded models. Known only where the list asks for them. */
  covers?: string[];
};

export type DesignersResult = {
  designers: Designer[];
  /** The page these designers are from: the first one when the asked one is past the end. */
  page: number;
  totalCount: number;
};

/** What the list is narrowed to. */
export type DesignersFilterValues = {
  groups: string[];
  levels: DesignerLevel[];
};
