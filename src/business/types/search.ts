import type { Category } from "./category";
import type { Tables } from "./database.generated";

/** A category with everything that a search compares. */
export type SearchCategory = Category &
  Pick<Tables<"categories">, "id"> & {
    group: Pick<Tables<"category_groups">, "name_en" | "name_ua"> | null;
  };

export type FoundCategory = SearchCategory & { modelsCount: number };

export type FoundModel = Pick<
  Tables<"models">,
  | "cover_image_path"
  | "description_en"
  | "description_ua"
  | "id"
  | "minimum_plan"
  | "preview_model_path"
  | "slug"
  | "title_en"
  | "title_ua"
> & { category: Category | null };

export type FoundDesigner = Pick<
  Tables<"profiles">,
  "avatar_path" | "bio" | "id" | "username"
>;

/** What the search of the whole site shows for a text. */
export type SearchAnswer = {
  /** What was asked. Empty for what is offered before anything is typed. */
  text: string;
  categories: FoundCategory[];
  models: FoundModel[];
  modelsCount: number;
  designers: FoundDesigner[];
};
