import {
  catalogFormatValues,
  catalogPlanKeys,
} from "@/src/business/constants/catalogConfig";
import type {
  CatalogFilterOption,
  CatalogFilterValues,
} from "@/src/business/types/catalog";
import type {
  CatalogGroup,
  CategoryGroupOption,
} from "@/src/business/types/category";
import { parseListParam, splitParam } from "@/src/shared/hooks/use-url-filters";
import { toggleValue } from "@/src/shared/utils/toggleValue";

export function readCatalogFilters(
  params: URLSearchParams,
): CatalogFilterValues {
  const categories = splitParam(params.get("category"));

  return {
    groups: categories.length > 0 ? [] : splitParam(params.get("group")),
    categories,
    plans: parseListParam(params.get("plans"), catalogPlanKeys),
    formats: parseListParam(params.get("formats"), catalogFormatValues),
  };
}

/** The filters as search params, null for the ones that are not set. */
export function catalogFilterParams(filters: CatalogFilterValues) {
  return {
    group: filters.groups.join(",") || null,
    category: filters.categories.join(",") || null,
    plans: filters.plans.join(",") || null,
    formats: filters.formats.join(",") || null,
  };
}

/** Picks a filter or drops it. Groups and categories replace each other. */
export function toggleCatalogFilter<TKey extends keyof CatalogFilterValues>(
  filters: CatalogFilterValues,
  key: TKey,
  value: CatalogFilterValues[TKey][number],
): CatalogFilterValues {
  return {
    ...filters,
    ...(key === "groups" && { categories: [] }),
    ...(key === "categories" && { groups: [] }),
    [key]: toggleValue<string>(filters[key], value),
  };
}

/** Leaves out what has no models yet, unless it is picked already. */
export function pickableCatalogGroups(
  groups: CategoryGroupOption[],
  picked: Pick<CatalogFilterValues, "categories" | "groups">,
): CatalogGroup[] {
  return groups
    .map((group, index) => ({
      ...group,
      index,
      categories: group.categories.filter(
        ({ hasModels, value }) =>
          hasModels || picked.categories.includes(value),
      ),
    }))
    .filter(
      ({ categories, value }) =>
        categories.length > 0 || picked.groups.includes(value),
    );
}

export function resolveOptionLabel(
  options: CatalogFilterOption[],
  value: string,
): string {
  const match = options.find((option) => option.value === value);

  if (match?.label) {
    return match.label;
  }

  return value
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function flattenCategoryGroups(
  groups: CategoryGroupOption[],
): CatalogFilterOption[] {
  return groups.flatMap((group) => group.categories);
}

export function resolveCategoryGroupLabel(
  groups: CategoryGroupOption[],
  value: string,
): string {
  const match = groups.find((group) => group.value === value);

  if (match?.label) {
    return match.label;
  }

  return resolveOptionLabel([], value);
}
