import { NO_CATALOG_FILTERS } from "@/src/business/constants/catalogConfig";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CategoryGroupOption } from "@/src/business/types/category";
import {
  flattenCategoryGroups,
  resolveCategoryGroupLabel,
  resolveOptionLabel,
  toggleCatalogFilter,
} from "@/src/business/utils/catalogFilters";
import { Button } from "@/src/shared/components/Button";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type CatalogAppliedFiltersProps = {
  categoryGroups: CategoryGroupOption[];
  filters: CatalogFilterValues;
  onChange: (filters: CatalogFilterValues) => void;
};

/** The filters that are on. One whole group is not here: its chip shows it. */
function CatalogAppliedFilters({
  categoryGroups,
  filters,
  onChange,
}: CatalogAppliedFiltersProps) {
  const t = useTranslations("Catalog");
  const categories = flattenCategoryGroups(categoryGroups);
  const groups = filters.groups.length > 1 ? filters.groups : [];

  const pills = [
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
      label: t(`filters.plan.options.${plan}`),
      without: toggleCatalogFilter(filters, "plans", plan),
    })),
    ...filters.formats.map((format) => ({
      key: `format-${format}`,
      label: t(`filters.format.options.${format}`),
      without: toggleCatalogFilter(filters, "formats", format),
    })),
  ];

  if (pills.length === 0) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label={t("activeFiltersLabel")}
      className="flex flex-wrap items-center gap-2"
    >
      {pills.map(({ key, label, without }) => (
        <Button
          key={key}
          variant="ghost"
          aria-label={t("removeFilter", { name: label })}
          onClick={() => onChange(without)}
          className="bg-foreground text-background hover:bg-foreground/85 hover:text-background gap-1.5 pr-3 font-semibold has-[>svg]:pl-4"
        >
          {label}
          <XIcon aria-hidden strokeWidth={2.5} />
        </Button>
      ))}
      <Button
        variant="ghost"
        onClick={() =>
          onChange({
            ...NO_CATALOG_FILTERS,
            groups: groups.length > 0 ? [] : filters.groups,
          })
        }
        className="px-3 font-semibold"
      >
        {t("resetFilters")}
      </Button>
    </div>
  );
}

export default CatalogAppliedFilters;
