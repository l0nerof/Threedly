"use client";

import { GroupChips } from "@/src/business/components/ListPage/GroupChips";
import { ListHeader } from "@/src/business/components/ListPage/ListHeader";
import { ListSearch } from "@/src/business/components/ListPage/ListSearch";
import { SortDropdown } from "@/src/business/components/ListPage/SortDropdown";
import { catalogSortValues } from "@/src/business/constants/catalogConfig";
import { useCatalogModels } from "@/src/business/hooks/useCatalogModels";
import type { CategoryGroupOption } from "@/src/business/types/category";
import {
  catalogFilterParams,
  flattenCategoryGroups,
  pickableCatalogGroups,
  readCatalogFilters,
  resolveCategoryGroupLabel,
  resolveOptionLabel,
} from "@/src/business/utils/catalogFilters";
import { pluralForm } from "@/src/business/utils/pluralForm";
import {
  parseListParam,
  updateQuery,
  useUrlFilters,
} from "@/src/shared/hooks/use-url-filters";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import CatalogAppliedFilters from "../CatalogAppliedFilters";
import CatalogFilters from "../CatalogFilters";
import { MyPlanFilter } from "../CatalogFilters/MyPlanFilter";
import CatalogResults from "../CatalogResults";

type CatalogShellProps = {
  categoryGroups: CategoryGroupOption[];
};

function CatalogShell({ categoryGroups }: CatalogShellProps) {
  const t = useTranslations("Catalog");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const {
    searchValue,
    setSearchValue,
    activeSearch,
    page,
    applyFilter,
    setPage,
    resetAll,
  } = useUrlFilters();

  const filters = readCatalogFilters(searchParams);
  const sort =
    parseListParam(searchParams.get("sort"), catalogSortValues)[0] ??
    catalogSortValues[0];
  const result = useCatalogModels({
    page,
    sort,
    search: activeSearch,
    ...filters,
  });
  const totalCount = result.data?.totalCount;

  // The pressed control often goes away, and the focus would go with it.
  const resultsRef = useRef<HTMLElement>(null);
  const focusResults = () => resultsRef.current?.focus({ preventScroll: true });

  const groups = pickableCatalogGroups(categoryGroups, filters);
  const pickedNames = [
    ...filters.groups.map((group) =>
      resolveCategoryGroupLabel(categoryGroups, group),
    ),
    ...filters.categories.map((category) =>
      resolveOptionLabel(flattenCategoryGroups(categoryGroups), category),
    ),
  ];

  const groupParams = (group: string | null) => ({ group, category: null });
  const hrefFor = (group: string | null) => {
    const query = updateQuery(searchParams, groupParams(group));

    return query ? `/catalog?${query}` : "/catalog";
  };

  return (
    <div className="container flex flex-col gap-4 pt-28 pb-24 sm:pt-32">
      <ListHeader
        title={pickedNames.length === 1 ? pickedNames[0] : t("title")}
        count={
          totalCount !== undefined
            ? t("resultsArea.count", {
                count: totalCount,
                form: pluralForm(totalCount, locale),
              })
            : undefined
        }
        isLoading={totalCount === undefined && !result.isError}
      />

      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <ListSearch
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={searchValue}
          onChange={setSearchValue}
          onClear={() => {
            setSearchValue("");
            applyFilter({ q: null });
          }}
          onSubmit={focusResults}
        />
        <div className="flex gap-2.5">
          <MyPlanFilter
            plans={filters.plans}
            onChange={(plans) =>
              applyFilter(catalogFilterParams({ ...filters, plans }))
            }
            className="h-12 text-base max-lg:hidden"
          />
          <CatalogFilters
            groups={groups}
            filters={filters}
            search={activeSearch}
            modelsCount={totalCount}
            onApply={(next) => applyFilter(catalogFilterParams(next))}
          />
          <SortDropdown
            options={catalogSortValues.map((value) => ({
              value,
              label: t(`sortOptions.${value}.label`),
              description: t(`sortOptions.${value}.description`),
            }))}
            selected={sort}
            onChange={(next) =>
              applyFilter({ sort: next !== catalogSortValues[0] ? next : null })
            }
          />
        </div>
      </div>

      {groups.length > 0 && (
        <GroupChips
          groups={groups}
          current={groups
            .filter(
              (group) =>
                filters.groups.includes(group.value) ||
                group.categories.some(({ value }) =>
                  filters.categories.includes(value),
                ),
            )
            .map(({ value }) => value)}
          isWhole={filters.groups.length + filters.categories.length === 0}
          hrefFor={hrefFor}
          onPick={(group) => applyFilter(groupParams(group))}
        />
      )}

      <CatalogAppliedFilters
        categoryGroups={categoryGroups}
        filters={filters}
        onChange={(next) => {
          applyFilter(catalogFilterParams(next));
          focusResults();
        }}
      />

      <CatalogResults
        ref={resultsRef}
        result={result}
        search={activeSearch}
        hasFilters={Object.values(filters).some((values) => values.length > 0)}
        onPageChange={(page) => {
          setPage(page);
          resultsRef.current?.scrollIntoView();
          focusResults();
        }}
        onRetry={() => {
          void result.refetch();
          focusResults();
        }}
        onResetAll={() => {
          resetAll();
          focusResults();
        }}
      />
    </div>
  );
}

export default CatalogShell;
