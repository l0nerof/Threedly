import type { QuickViewFacts } from "@/src/business/types/catalog";
import {
  resolveModelCoverImageUrl,
  resolveModelPreviewUrl,
} from "@/src/business/utils/modelUpload";
import { resolveAvatarPublicUrl } from "@/src/business/utils/supabase/storage";

/** What the quick view shows of a model beside what its card has. */
export const QUICK_VIEW_SELECT =
  "preview_model_path, file_size_bytes, polygon_count, creator:profiles!models_creator_id_fkey(id, username, avatar_path)";

/** What a model's card and its quick view show. */
export const MODEL_CARD_SELECT =
  `id, slug, title_ua, title_en, description_ua, description_en, cover_image_path, minimum_plan, file_format, download_count, is_featured, published_at, ${QUICK_VIEW_SELECT}` as const;

/** With addresses in the place of the paths that the database keeps. */
export function resolveQuickViewFacts<Facts extends QuickViewFacts>(
  facts: Facts,
): Facts {
  const { creator, preview_model_path } = facts;

  return {
    ...facts,
    preview_model_path: resolveModelPreviewUrl(preview_model_path),
    creator: creator && {
      ...creator,
      avatar_path: resolveAvatarPublicUrl(creator.avatar_path),
    },
  };
}

export function resolveModelCard<
  Card extends QuickViewFacts & { cover_image_path: string },
>(card: Card): Card {
  return {
    ...resolveQuickViewFacts(card),
    cover_image_path: resolveModelCoverImageUrl(card.cover_image_path),
  };
}
