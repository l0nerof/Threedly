import { PUBLICATION_SOURCE_BUCKET } from "@/src/business/constants/modelPublication";
import type { PublicationAssetSummary } from "@/src/business/types/modelPublication";
import { publicationAssetPath } from "@/src/business/utils/modelPublication";
import { createClient } from "@/src/business/utils/supabase/client";

/** The saved file of a draft. The storage gives it to its author alone. */
export async function downloadPublicationSource(
  userId: string,
  draftId: string,
  source: PublicationAssetSummary,
): Promise<Blob> {
  const { data, error } = await createClient()
    .storage.from(PUBLICATION_SOURCE_BUCKET)
    .download(publicationAssetPath(userId, draftId, source));
  if (error) throw error;
  return data;
}
