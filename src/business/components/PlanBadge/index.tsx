import { PLAN_BADGE_COLORS } from "@/src/business/constants/catalogConfig";
import type { MarketplacePlanKey } from "@/src/business/constants/plans";
import { Badge } from "@/src/shared/components/Badge/index";
import { cn } from "@/src/shared/utils/cn";

type PlanBadgeProps = {
  plan: MarketplacePlanKey;
  label?: string;
  className?: string;
  /** Stuck on a little askew, with a light rim. */
  isSticker?: boolean;
};

function PlanBadge({
  plan,
  label,
  className,
  isSticker = false,
}: PlanBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "tracking-wide uppercase",
        PLAN_BADGE_COLORS[plan],
        isSticker &&
          "border-surface -rotate-5 border-2 px-2.5 text-sm font-extrabold tracking-normal normal-case shadow-xs",
        className,
      )}
    >
      {label ?? plan}
    </Badge>
  );
}

export default PlanBadge;
