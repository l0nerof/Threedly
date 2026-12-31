import { FiltersDrawer } from "@/src/business/components/ListPage/FiltersDrawer";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import { FiltersForm } from "./FiltersForm";

type CatalogFiltersProps = {
  groups: CatalogGroup[];
  filters: CatalogFilterValues;
  search?: string;
  /** How many models the filters leave now. */
  modelsCount?: number;
  onApply: (filters: CatalogFilterValues) => void;
};

function CatalogFilters({
  groups,
  filters,
  search,
  modelsCount,
  onApply,
}: CatalogFiltersProps) {
  // One whole group is not counted: its chip on the page shows it.
  const filtersCount =
    filters.plans.length +
    filters.formats.length +
    filters.categories.length +
    (filters.groups.length > 1 ? filters.groups.length : 0);

  return (
    <FiltersDrawer count={filtersCount}>
      {(close) => (
        <FiltersForm
          groups={groups}
          applied={filters}
          search={search}
          appliedCount={modelsCount}
          onApply={(nextFilters) => {
            onApply(nextFilters);
            close();
          }}
        />
      )}
    </FiltersDrawer>
  );
}

export default CatalogFilters;
