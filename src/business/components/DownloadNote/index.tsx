"use client";

import {
  PLAN_LABELS,
  PLAN_MONTHLY_DOWNLOADS,
} from "@/src/business/constants/plans";
import { useModelAccess } from "@/src/business/hooks/useDownloads";
import { useQuotaText } from "@/src/business/hooks/useQuotaText";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { useTranslations } from "next-intl";

type DownloadNoteProps = {
  modelId: string;
  minimumPlan: CatalogPlanKey;
};

/** What a download takes from this viewer, or why they cannot have it yet. */
function DownloadNote({ modelId, minimumPlan }: DownloadNoteProps) {
  const t = useTranslations("Downloads.note");
  const quotaText = useQuotaText();
  const access = useModelAccess(modelId, minimumPlan);

  switch (access.status) {
    case "guest":
      return t("guest", {
        plan: minimumPlan,
        limit: PLAN_MONTHLY_DOWNLOADS.free,
      });
    case "plan":
      return t("plan", {
        plan: minimumPlan,
        current: PLAN_LABELS[access.plan],
      });
    case "again":
      return t("again");
    case "left":
    case "limit":
      return quotaText(access.left, access.limit);
    default:
      return t("access", { plan: minimumPlan });
  }
}

export default DownloadNote;
