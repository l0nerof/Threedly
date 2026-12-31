import { CATEGORY_GROUP_CLAYS } from "@/src/business/constants/header";
import { cn } from "@/src/shared/utils/cn";

/** A category group's mark: a ball of the next clay. */
export function ClayBall({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inset-shadow-puff size-3 shrink-0 rounded-full",
        CATEGORY_GROUP_CLAYS[index % CATEGORY_GROUP_CLAYS.length],
      )}
    />
  );
}
