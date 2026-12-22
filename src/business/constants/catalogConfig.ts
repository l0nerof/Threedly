import type { CatalogFilterValues } from "@/src/business/types/catalog";

export {
  PLAN_BADGE_COLORS,
  marketplacePlanKeys as catalogPlanKeys,
} from "@/src/business/constants/plans";

export const catalogFormatValues = ["glb", "fbx", "max"] as const;

export const catalogSortValues = ["curated", "fresh", "downloads"] as const;

export const NO_CATALOG_FILTERS: CatalogFilterValues = {
  groups: [],
  categories: [],
  plans: [],
  formats: [],
};

export const CATALOG_GRID_CLASS =
  "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4 xl:gap-6";

/** Fills whole rows of the grid at every width. */
export const CATALOG_PAGE_SIZE = 12;

/** With fewer categories the filters show no search field for them. */
export const CATALOG_CATEGORY_SEARCH_MIN_COUNT = 12;

export const FEATURED_MODELS_MIN_COUNT = 5;
