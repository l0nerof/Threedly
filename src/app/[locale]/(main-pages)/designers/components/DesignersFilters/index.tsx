import { FiltersDrawer } from "@/src/business/components/ListPage/FiltersDrawer";
import type { CatalogGroup } from "@/src/business/types/category";
import type { DesignersFilterValues } from "@/src/business/types/designer";
import { FiltersForm } from "./FiltersForm";

type DesignersFiltersProps = {
  groups: CatalogGroup[];
  filters: DesignersFilterValues;
  search?: string;
  /** How many designers the filters leave now. */
  designersCount?: number;
  onApply: (filters: DesignersFilterValues) => void;
};

function DesignersFilters({
  groups,
  filters,
  search,
  designersCount,
  onApply,
}: DesignersFiltersProps) {
  // One group is not counted: its chip on the page shows it.
  const filtersCount =
    filters.levels.length +
    (filters.groups.length > 1 ? filters.groups.length : 0);

  return (
    <FiltersDrawer count={filtersCount}>
      {(close) => (
        <FiltersForm
          groups={groups}
          applied={filters}
          search={search}
          appliedCount={designersCount}
          onApply={(nextFilters) => {
            onApply(nextFilters);
            close();
          }}
        />
      )}
    </FiltersDrawer>
  );
}

export default DesignersFilters;
