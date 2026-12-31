import type { z } from "zod";
import type { favoritesErrorCodes } from "../constants/favorites";
import type {
  designerFollowInputSchema,
  modelFavoriteInputSchema,
} from "../schemas/favorites";
import type { FoundModel } from "./search";

export type FavoritesErrorCode = (typeof favoritesErrorCodes)[number];
export type SetModelFavoriteArgs = z.infer<typeof modelFavoriteInputSchema>;
export type SetDesignerFollowArgs = z.infer<typeof designerFollowInputSchema>;
export type FavoriteResourceKind = "model" | "designer";
export type SavedModels = {
  /** All of them, not only the latest ones in `models`. */
  count: number;
  models: FoundModel[];
};
export type FavoriteMutation = {
  userId: SetModelFavoriteArgs["userId"];
  targetId: SetModelFavoriteArgs["modelId"];
  selected: boolean;
  revision: number;
};
