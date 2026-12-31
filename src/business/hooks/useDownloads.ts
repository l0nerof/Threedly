"use client";

import { useFavoritesUser } from "@/src/business/hooks/useFavoritesSession";
import { downloadsMonthOptions } from "@/src/business/queries/downloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import type { ModelAccess } from "@/src/business/types/modelDownload";
import { includedPlans } from "@/src/business/utils/plans";
import { useIsHydrated } from "@/src/shared/hooks/use-is-hydrated";
import { useQuery } from "@tanstack/react-query";

/** What the member who is signed in has downloaded this month and may still. */
export function useDownloadsMonth() {
  const { data: userId } = useFavoritesUser();

  return useQuery(downloadsMonthOptions(userId));
}

/** Whether the viewer can download a model. The server has the last word. */
export function useModelAccess(
  modelId: string,
  minimumPlan: CatalogPlanKey,
): ModelAccess {
  // What streams in late hydrates after the viewer is known, but its HTML was
  // made without one.
  const isHydrated = useIsHydrated();
  const { data: userId } = useFavoritesUser();
  const { data: month } = useDownloadsMonth();

  if (isHydrated && userId === null) return { status: "guest" };
  if (!isHydrated || !month) return { status: "unknown" };

  const { left, limit, modelIds, plan } = month;

  if (!includedPlans(plan).includes(minimumPlan)) {
    return { status: "plan", plan };
  }
  if (modelIds.includes(modelId)) return { status: "again" };
  return { status: left > 0 ? "left" : "limit", left, limit };
}
