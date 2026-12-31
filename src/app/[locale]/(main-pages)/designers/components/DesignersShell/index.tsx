"use client";

import { GroupChips } from "@/src/business/components/ListPage/GroupChips";
import { ListHeader } from "@/src/business/components/ListPage/ListHeader";
import { ListSearch } from "@/src/business/components/ListPage/ListSearch";
import { SortDropdown } from "@/src/business/components/ListPage/SortDropdown";
import MotionButton from "@/src/business/components/MotionButton";
import { useDesigners } from "@/src/business/hooks/useDesigners";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { designerSortValues } from "@/src/business/types/designer";
import { pickableCatalogGroups } from "@/src/business/utils/catalogFilters";
import {
  designersFilterParams,
  readDesignersFilters,
} from "@/src/business/utils/designersFilters";
import { pluralForm } from "@/src/business/utils/pluralForm";
import {
  parseListParam,
  updateQuery,
  useUrlFilters,
} from "@/src/shared/hooks/use-url-filters";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import DesignersAppliedFilters from "../DesignersAppliedFilters";
import DesignersFilters from "../DesignersFilters";
import DesignersGraph from "../DesignersGraph";
import DesignersResults from "../DesignersResults";

type DesignersShellProps = {
  categoryGroups: CategoryGroupOption[];
};

function DesignersShell({ categoryGroups }: DesignersShellProps) {
  const t = useTranslations("Designers");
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

  const filters = readDesignersFilters(searchParams);
  const sort =
    parseListParam(searchParams.get("sort"), designerSortValues)[0] ??
    designerSortValues[0];
  const result = useDesigners({ page, sort, search: activeSearch, ...filters });
  const totalCount = result.data?.totalCount;

  // The pressed control often goes away, and the focus would go with it.
  const resultsRef = useRef<HTMLElement>(null);
  const focusResults = () => resultsRef.current?.focus({ preventScroll: true });

  const groups = pickableCatalogGroups(categoryGroups, {
    groups: filters.groups,
    categories: [],
  });

  const hrefFor = (group: string | null) => {
    const query = updateQuery(searchParams, { groups: group });

    return query ? `/designers?${query}` : "/designers";
  };

  return (
    <>
      <ListHeader
        title={t("title")}
        count={
          totalCount !== undefined
            ? t("count", {
                count: totalCount,
                form: pluralForm(totalCount, locale),
              })
            : undefined
        }
        isLoading={totalCount === undefined && !result.isError}
      >
        <DesignersGraph designers={result.data?.designers ?? []} />
        <MotionButton className="absolute top-17 right-3" />
      </ListHeader>

      <div className="container flex flex-col gap-4 pt-6 pb-24">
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
            <DesignersFilters
              groups={groups}
              filters={filters}
              search={activeSearch}
              designersCount={totalCount}
              onApply={(next) => applyFilter(designersFilterParams(next))}
            />
            <SortDropdown
              options={designerSortValues.map((value) => ({
                value,
                label: t(`sortOptions.${value}.label`),
                description: t(`sortOptions.${value}.description`),
              }))}
              selected={sort}
              onChange={(next) =>
                applyFilter({
                  sort: next !== designerSortValues[0] ? next : null,
                })
              }
            />
          </div>
        </div>

        {groups.length > 0 && (
          <GroupChips
            groups={groups}
            current={filters.groups}
            isWhole={filters.groups.length === 0}
            hrefFor={hrefFor}
            onPick={(group) => applyFilter({ groups: group })}
          />
        )}

        <DesignersAppliedFilters
          categoryGroups={categoryGroups}
          filters={filters}
          onChange={(next) => {
            applyFilter(designersFilterParams(next));
            focusResults();
          }}
        />

        <DesignersResults
          ref={resultsRef}
          result={result}
          search={activeSearch}
          hasFilters={filters.groups.length + filters.levels.length > 0}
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
    </>
  );
}

export default DesignersShell;
