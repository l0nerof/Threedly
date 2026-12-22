import {
  CATALOG_GRID_CLASS,
  CATALOG_PAGE_SIZE,
} from "@/src/business/constants/catalogConfig";
import { Skeleton } from "@/src/shared/components/Skeleton";

/** A page of empty cards with the measures of `ModelCardShell`. */
function CatalogResultsSkeleton() {
  return (
    <div className={CATALOG_GRID_CLASS}>
      {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
        <div
          key={index}
          className="bg-surface rounded-3xl border p-1.5 sm:rounded-4xl sm:p-2"
        >
          <Skeleton className="aspect-square rounded-2xl sm:rounded-3xl" />
          <div className="flex flex-col gap-1.5 px-2 py-3">
            <Skeleton className="h-5.5 w-4/5" />
            <Skeleton className="h-6 w-1/2" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-9 rounded-full pointer-coarse:h-11" />
            <Skeleton className="h-9 rounded-full pointer-coarse:h-11" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default CatalogResultsSkeleton;
