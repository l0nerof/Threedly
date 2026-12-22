"use client";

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
import { Skeleton } from "@/src/shared/components/Skeleton";
import {
  parseListParam,
  useUrlFilters,
} from "@/src/shared/hooks/use-url-filters";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import CatalogAppliedFilters from "../CatalogAppliedFilters";
import CatalogFilters from "../CatalogFilters";
import CatalogGroupChips from "../CatalogGroupChips";
import CatalogResults from "../CatalogResults";
import CatalogSearch from "../CatalogSearch";
import CatalogSortDropdown from "../CatalogSortDropdown";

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
    applyFilter,
    setPage,
    resetAll,
  } = useUrlFilters();

  const filters = readCatalogFilters(searchParams);
  const sort =
    parseListParam(searchParams.get("sort"), catalogSortValues)[0] ??
    catalogSortValues[0];
  const result = useCatalogModels({
    page: Math.max(1, Number.parseInt(searchParams.get("page") ?? "") || 1),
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

  return (
    <div className="container flex flex-col gap-4 pt-28 pb-24 sm:pt-32">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
        <h1 className="text-4xl text-balance sm:text-6xl lg:text-7xl">
          {pickedNames.length === 1 ? pickedNames[0] : t("title")}
        </h1>
        <div
          aria-live="polite"
          className="text-muted-foreground pb-1.5 font-semibold"
        >
          {totalCount !== undefined
            ? t("resultsArea.count", {
                count: totalCount,
                form: pluralForm(totalCount, locale),
              })
            : !result.isError && <Skeleton className="h-6 w-24" />}
        </div>
      </header>

      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <CatalogSearch
          value={searchValue}
          onChange={setSearchValue}
          onClear={() => {
            setSearchValue("");
            applyFilter({ q: null });
          }}
          onSubmit={focusResults}
        />
        <div className="flex gap-2.5">
          <CatalogFilters
            groups={groups}
            filters={filters}
            search={activeSearch}
            modelsCount={totalCount}
            onApply={(next) => applyFilter(catalogFilterParams(next))}
          />
          <CatalogSortDropdown
            selectedSort={sort}
            onSortChange={(next) =>
              applyFilter({ sort: next !== catalogSortValues[0] ? next : null })
            }
          />
        </div>
      </div>

      {groups.length > 0 && (
        <CatalogGroupChips groups={groups} filters={filters} />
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
