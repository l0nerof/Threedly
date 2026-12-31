import type { DesignersFilterValues } from "@/src/business/types/designer";

export const NO_DESIGNERS_FILTERS: DesignersFilterValues = {
  groups: [],
  levels: [],
};

export const DESIGNERS_GRID_CLASS =
  "grid gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3";

/** Fills whole rows of the grid at every width. */
export const DESIGNERS_PAGE_SIZE = 12;

/** The cards whose covers are in sight when the list opens. */
export const DESIGNERS_EAGER_CARDS = 3;

/** How many covers a designer's card shows. */
export const DESIGNER_COVERS_COUNT = 3;
