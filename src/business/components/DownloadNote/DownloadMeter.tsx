"use client";

import { useModelAccess } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { downloadMarks } from "@/src/business/utils/downloadMarks";
import { cn } from "@/src/shared/utils/cn";

type DownloadMeterProps = {
  modelId: string;
  minimumPlan: CatalogPlanKey;
};

/**
 * The month's downloads in a row: the used ones, the one that this model takes
 * and the rest. The note beside it says the same in words.
 */
function DownloadMeter({ modelId, minimumPlan }: DownloadMeterProps) {
  const access = useModelAccess(modelId, minimumPlan);
  if (access.status !== "left" && access.status !== "limit") return null;

  const { count, used } = downloadMarks(access.left, access.limit);

  return (
    <div
      aria-hidden
      className="motion-safe:animate-in motion-safe:fade-in flex h-2 gap-0.75 duration-300"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex-1 rounded-[1px]",
            index < used
              ? "bg-foreground/15"
              : index === used
                ? "bg-primary"
                : "bg-foreground/45",
          )}
        />
      ))}
    </div>
  );
}

export default DownloadMeter;
