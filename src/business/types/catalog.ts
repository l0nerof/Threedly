import {
  catalogFormatValues,
  catalogSortValues,
} from "../constants/catalogConfig";
import type { Category } from "./category";
import type { Tables } from "./database.generated";

export type CatalogPlanKey = Tables<"models">["minimum_plan"];

export type CatalogFormatValue = (typeof catalogFormatValues)[number];

export type CatalogSortValue = (typeof catalogSortValues)[number];

export type CatalogFilterOption = {
  value: string;
  label: string;
};

/** What the list is narrowed to. Whole groups and single categories never mix. */
export type CatalogFilterValues = {
  groups: string[];
  categories: string[];
  plans: CatalogPlanKey[];
  formats: CatalogFormatValue[];
};

/** What the quick view shows of a model beside what its card has. */
export type QuickViewFacts = Pick<
  Tables<"models">,
  "file_size_bytes" | "polygon_count" | "preview_model_path"
> & {
  /** Null once the designer's account is gone. */
  creator: Pick<Tables<"profiles">, "avatar_path" | "id" | "username"> | null;
};

/** Without the facts where they could not be read. */
export type CatalogModel = Pick<
  Tables<"models">,
  | "cover_image_path"
  | "description_en"
  | "description_ua"
  | "download_count"
  | "file_format"
  | "id"
  | "is_featured"
  | "minimum_plan"
  | "published_at"
  | "slug"
  | "title_en"
  | "title_ua"
> &
  Partial<QuickViewFacts>;

/** What the model's own page shows. */
export type ModelDetails = CatalogModel &
  QuickViewFacts & { category: Category };

export type CatalogModelsResult = {
  models: CatalogModel[];
  /** The page these models are from: the first one when the asked one is past the end. */
  page: number;
  totalCount: number;
};
