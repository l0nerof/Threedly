import ModelCardSkeleton from "@/src/business/components/ModelCardSkeleton";
import {
  CATALOG_GRID_CLASS,
  CATALOG_PAGE_SIZE,
} from "@/src/business/constants/catalogConfig";

/** A page of empty cards. */
function CatalogResultsSkeleton() {
  return (
    <div className={CATALOG_GRID_CLASS}>
      {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
        <ModelCardSkeleton key={index} />
      ))}
    </div>
  );
}

export default CatalogResultsSkeleton;
