"use client";

import { GroupChips } from "@/src/business/components/ListPage/GroupChips";
import { ListHeader } from "@/src/business/components/ListPage/ListHeader";
import { ListSearch } from "@/src/business/components/ListPage/ListSearch";
import { SortDropdown } from "@/src/business/components/ListPage/SortDropdown";
import MotionButton from "@/src/business/components/MotionButton";
import RenderRegion from "@/src/business/components/RenderRegion";
import { catalogSortValues } from "@/src/business/constants/catalogConfig";
import {
  CATALOG_SCENE,
  CATEGORY_SCENES,
} from "@/src/business/constants/scenes";
import { useCatalogModels } from "@/src/business/hooks/useCatalogModels";
import type { CategoryGroupOption } from "@/src/business/types/category";
import {
  catalogFilterParams,
  flattenCategoryGroups,
  pickableCatalogGroups,
  pickedCategories,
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
import CatalogOutliner from "../CatalogOutliner";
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

  const [category, ...others] = pickedCategories(groups, filters);
  const scene =
    (others.length === 0 && CATEGORY_SCENES[category]) || CATALOG_SCENE;

  const groupParams = (group: string | null) => ({ group, category: null });
  const hrefFor = (group: string | null) => {
    const query = updateQuery(searchParams, groupParams(group));

    return query ? `/catalog?${query}` : "/catalog";
  };

  return (
    <>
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
        isWide
      >
        <RenderRegion
          key={scene}
          scene={scene}
          sizes="(min-width: 768px) 1700px, 1400px"
          regionClassName="h-4/5 w-2/5 md:w-1/4"
          isRoaming
          isPriority
          className="motion-safe:animate-in motion-safe:fade-in absolute inset-x-0 top-28 bottom-14 -z-10 duration-500 md:top-14 md:bottom-0 md:left-1/4 md:mask-l-from-80% md:mask-l-to-95%"
        />
        <MotionButton className="absolute top-17 right-3" />
      </ListHeader>

      <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]">
        <CatalogOutliner
          groups={groups}
          filters={filters}
          onChange={(next) => applyFilter(catalogFilterParams(next))}
          className="sticky top-14 h-[calc(100dvh-3.5rem)] self-start max-lg:hidden"
        />

        <div className="mx-auto flex w-full max-w-360 min-w-0 flex-col gap-4 px-4 pt-6 pb-24 sm:px-6 lg:px-8">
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
              <div className="contents lg:hidden">
                <CatalogFilters
                  groups={groups}
                  filters={filters}
                  search={activeSearch}
                  modelsCount={totalCount}
                  onApply={(next) => applyFilter(catalogFilterParams(next))}
                />
              </div>
              <SortDropdown
                options={catalogSortValues.map((value) => ({
                  value,
                  label: t(`sortOptions.${value}.label`),
                  description: t(`sortOptions.${value}.description`),
                }))}
                selected={sort}
                onChange={(next) =>
                  applyFilter({
                    sort: next !== catalogSortValues[0] ? next : null,
                  })
                }
              />
            </div>
          </div>

          <div className="contents lg:hidden">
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
                isWhole={
                  filters.groups.length + filters.categories.length === 0
                }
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
          </div>

          <CatalogResults
            ref={resultsRef}
            result={result}
            search={activeSearch}
            hasFilters={Object.values(filters).some(
              (values) => values.length > 0,
            )}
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
      </div>
    </>
  );
}

export default CatalogShell;
