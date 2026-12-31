import { AppliedFilters } from "@/src/business/components/ListPage/AppliedFilters";
import { NO_DESIGNERS_FILTERS } from "@/src/business/constants/designersConfig";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type { DesignersFilterValues } from "@/src/business/types/designer";
import { resolveCategoryGroupLabel } from "@/src/business/utils/catalogFilters";
import { toggleValue } from "@/src/shared/utils/toggleValue";

type DesignersAppliedFiltersProps = {
  categoryGroups: CategoryGroupOption[];
  filters: DesignersFilterValues;
  onChange: (filters: DesignersFilterValues) => void;
};

function DesignersAppliedFilters({
  categoryGroups,
  filters,
  onChange,
}: DesignersAppliedFiltersProps) {
  const groups = filters.groups.length > 1 ? filters.groups : [];

  return (
    <AppliedFilters
      applied={[
        ...groups.map((group) => ({
          key: `group-${group}`,
          label: resolveCategoryGroupLabel(categoryGroups, group),
          without: { ...filters, groups: toggleValue(filters.groups, group) },
        })),
        ...filters.levels.map((level) => ({
          key: `level-${level}`,
          label: PLAN_LABELS[level],
          without: { ...filters, levels: toggleValue(filters.levels, level) },
        })),
      ]}
      withoutAll={{
        ...NO_DESIGNERS_FILTERS,
        groups: groups.length > 0 ? [] : filters.groups,
      }}
      onChange={onChange}
    />
  );
}

export default DesignersAppliedFilters;
