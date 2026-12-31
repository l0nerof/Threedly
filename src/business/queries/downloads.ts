import type { DownloadsMonth } from "@/src/business/types/modelDownload";
import { downloadsMonth } from "@/src/business/utils/downloadsMonth";
import { createClient } from "@/src/business/utils/supabase/client";
import { queryOptions, skipToken } from "@tanstack/react-query";

const STALE_MS = 60_000;

export const downloadsQueryKeys = {
  root: ["downloads"] as const,
  month: (userId: string) =>
    [...downloadsQueryKeys.root, "month", userId] as const,
};

async function fetchDownloadsMonth(
  userId: string,
  signal: AbortSignal,
): Promise<DownloadsMonth> {
  const supabase = createClient();
  const [overview, downloads] = await Promise.all([
    supabase.rpc("get_profile_overview").abortSignal(signal).maybeSingle(),
    supabase
      .from("downloads")
      .select("model_id")
      .eq("user_id", userId)
      .gte("created_at", downloadsMonth().start.toISOString())
      .abortSignal(signal),
  ]);

  if (overview.error || downloads.error) {
    throw new Error((overview.error ?? downloads.error)?.message);
  }
  // Someone else may have signed in meanwhile.
  if (overview.data?.profile_id !== userId) {
    throw new Error("The downloads are not of this member");
  }

  const { downloads_limit_monthly, downloads_used_this_month, plan_key } =
    overview.data;

  return {
    plan: plan_key,
    limit: downloads_limit_monthly,
    left: Math.max(downloads_limit_monthly - downloads_used_this_month, 0),
    modelIds: downloads.data.map(({ model_id }) => model_id),
  };
}

/** Nothing is asked while nobody is signed in. */
export function downloadsMonthOptions(userId: string | null | undefined) {
  return queryOptions({
    queryKey: downloadsQueryKeys.month(userId ?? "guest"),
    queryFn: userId
      ? ({ signal }) => fetchDownloadsMonth(userId, signal)
      : skipToken,
    staleTime: STALE_MS,
    retry: 1,
  });
}
