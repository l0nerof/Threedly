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

/**
 * By the width of the closest `@container/list`, not of the page: in the
 * catalog a panel stands beside the list.
 */
export const CATALOG_GRID_CLASS =
  "grid grid-cols-2 gap-3 @2xl/list:grid-cols-3 @2xl/list:gap-5 @5xl/list:grid-cols-4 @5xl/list:gap-6 @min-[98rem]/list:grid-cols-6";

/** How wide a cover is in that grid. */
export const CATALOG_IMAGE_SIZES =
  "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 384px";

/** The first row at its widest: these covers do not wait to be scrolled to. */
export const CATALOG_EAGER_COVERS = 6;

/** Fills whole rows of the grid at every width. */
export const CATALOG_PAGE_SIZE = 12;

/** With more categories the groups of the tree are folded at first. */
export const CATALOG_OPEN_BRANCHES_MAX = 12;

/** With fewer categories the filters show no search field for them. */
export const CATALOG_CATEGORY_SEARCH_MIN_COUNT = 12;
