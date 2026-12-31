"use client";

import {
  PLAN_LABELS,
  PLAN_MONTHLY_DOWNLOADS,
} from "@/src/business/constants/plans";
import { useModelAccess } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { downloadsMonth } from "@/src/business/utils/downloadsMonth";
import { formatDay } from "@/src/business/utils/formatDay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";

type DownloadNoteProps = {
  modelId: string;
  minimumPlan: CatalogPlanKey;
};

/** What a download takes from this viewer, or why they cannot have it yet. */
function DownloadNote({ modelId, minimumPlan }: DownloadNoteProps) {
  const t = useTranslations("Downloads.note");
  const locale = useLocale();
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
      return t("left", {
        left: access.left,
        limit: access.limit,
        form: pluralForm(access.limit, locale),
      });
    case "limit":
      return t("limit", {
        limit: access.limit,
        date: formatDay(downloadsMonth().end, locale),
      });
    default:
      return t("access", { plan: minimumPlan });
  }
}

export default DownloadNote;
