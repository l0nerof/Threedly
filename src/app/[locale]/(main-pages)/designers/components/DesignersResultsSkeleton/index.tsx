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
          className="bg-card flex flex-col gap-3.5 rounded-3xl border p-4.5 sm:rounded-4xl xl:p-5.5"
        >
          <div className="flex items-center gap-3.5">
            <Skeleton className="rounded-blob size-14" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-6 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
          </div>
          <Skeleton className="h-12" />
          <Skeleton className="h-11.5 w-30 rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

export default DesignersResultsSkeleton;
