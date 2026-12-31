"use client";

import DownloadMarks from "@/src/business/components/DownloadMarks";
import { useModelAccess } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";

type DownloadMeterProps = {
  modelId: string;
  minimumPlan: CatalogPlanKey;
};

/** The month's downloads, with the one that this model takes. */
function DownloadMeter({ modelId, minimumPlan }: DownloadMeterProps) {
  const access = useModelAccess(modelId, minimumPlan);
  if (access.status !== "left" && access.status !== "limit") return null;

  return <DownloadMarks left={access.left} limit={access.limit} isNextMarked />;
}

export default DownloadMeter;
