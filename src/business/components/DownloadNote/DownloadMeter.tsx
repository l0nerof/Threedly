"use client";

import { useModelAccess } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { cn } from "@/src/shared/utils/cn";

/** More of them than this would be too narrow to count. */
const MARKS_MAX = 25;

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

  const { left, limit } = access;
  const marks = Math.min(limit, MARKS_MAX);
  // A mark is several downloads then, and is used up with the last of them.
  const used = Math.floor(((limit - left) / limit) * marks);

  return (
    <div
      aria-hidden
      className="motion-safe:animate-in motion-safe:fade-in flex h-2 gap-0.75 duration-300"
    >
      {Array.from({ length: marks }, (_, index) => (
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
