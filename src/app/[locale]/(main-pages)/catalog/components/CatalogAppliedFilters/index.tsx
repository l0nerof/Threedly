import { AppliedFilters } from "@/src/business/components/ListPage/AppliedFilters";
import { NO_CATALOG_FILTERS } from "@/src/business/constants/catalogConfig";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CategoryGroupOption } from "@/src/business/types/category";
import {
  flattenCategoryGroups,
  resolveCategoryGroupLabel,
  resolveOptionLabel,
  toggleCatalogFilter,
} from "@/src/business/utils/catalogFilters";
import { useTranslations } from "next-intl";

type CatalogAppliedFiltersProps = {
  categoryGroups: CategoryGroupOption[];
  filters: CatalogFilterValues;
  onChange: (filters: CatalogFilterValues) => void;
};

function CatalogAppliedFilters({
  categoryGroups,
  filters,
  onChange,
}: CatalogAppliedFiltersProps) {
  const t = useTranslations("Catalog.filters");
  const categories = flattenCategoryGroups(categoryGroups);
  const groups = filters.groups.length > 1 ? filters.groups : [];

  return (
    <AppliedFilters
      applied={[
        ...groups.map((group) => ({
          key: `group-${group}`,
          label: resolveCategoryGroupLabel(categoryGroups, group),
          without: toggleCatalogFilter(filters, "groups", group),
        })),
        ...filters.categories.map((category) => ({
          key: `category-${category}`,
          label: resolveOptionLabel(categories, category),
          without: toggleCatalogFilter(filters, "categories", category),
        })),
        ...filters.plans.map((plan) => ({
          key: `plan-${plan}`,
          label: t(`plan.options.${plan}`),
          without: toggleCatalogFilter(filters, "plans", plan),
        })),
        ...filters.formats.map((format) => ({
          key: `format-${format}`,
          label: t(`format.options.${format}`),
          without: toggleCatalogFilter(filters, "formats", format),
        })),
      ]}
      withoutAll={{
        ...NO_CATALOG_FILTERS,
        groups: groups.length > 0 ? [] : filters.groups,
      }}
      onChange={onChange}
    />
  );
}

export default CatalogAppliedFilters;
