import {
  DESIGNERS_GRID_CLASS,
  DESIGNERS_PAGE_SIZE,
} from "@/src/business/constants/designersConfig";
import { Skeleton } from "@/src/shared/components/Skeleton";

/** A page of empty cards with the measures of `DesignerCard`. */
function DesignersResultsSkeleton() {
  return (
    <div className={DESIGNERS_GRID_CLASS}>
      {Array.from({ length: DESIGNERS_PAGE_SIZE }, (_, index) => (
        <div
          key={index}
          className="bg-card flex flex-col gap-4 rounded-2xl border p-4"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
          </div>
          <Skeleton className="h-10" />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="aspect-square rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default DesignersResultsSkeleton;
