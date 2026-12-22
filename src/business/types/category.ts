import type { Tables } from "@/src/business/types/database.generated";

export type Category = Pick<
  Tables<"categories">,
  "name_en" | "name_ua" | "slug"
>;

export type CategoryOption = {
  id: string;
  value: string;
  label: string;
  isFeatured?: boolean;
  /** Whether it has published models. Known only where the catalog asks. */
  hasModels?: boolean;
};

export type CategoryGroupOption = {
  id?: string;
  value: string;
  label: string;
  categories: CategoryOption[];
};

/** A group with its place among all of them, which gives it its clay. */
export type CatalogGroup = CategoryGroupOption & { index: number };

export type CategoryRow = Pick<
  Tables<"categories">,
  "id" | "is_featured" | "name_en" | "name_ua" | "slug" | "sort_order"
> & {
  models?: { id: string }[];
};

export type CategoryGroupRow = Pick<
  Tables<"category_groups">,
  "id" | "name_en" | "name_ua" | "slug" | "sort_order"
> & {
  categories: CategoryRow[] | null;
};
