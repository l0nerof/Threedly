"use client";

import { useDebounce } from "@/src/shared/hooks/use-debounce";
import { parsePage } from "@/src/shared/utils/parsePage";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export const SEARCH_MIN_CHARS = 2;
const SEARCH_DEBOUNCE_MS = 350;

export function splitParam(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").filter(Boolean);
}

export function parseListParam<T extends string>(
  value: string | null,
  allowed: readonly T[],
): T[] {
  if (!value) return [];
  return value
    .split(",")
    .filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** The query with some params changed (null drops one), from the first page. */
export function updateQuery(
  current: URLSearchParams,
  updates: Record<string, string | null>,
): string {
  const params = new URLSearchParams(current);
  params.delete("page");
  for (const [key, value] of Object.entries(updates)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }

  return params.toString();
}

type UseUrlFiltersReturn = {
  searchValue: string;
  setSearchValue: (value: string) => void;
  activeSearch: string | undefined;
  page: number;
  applyFilter: (updates: Record<string, string | null>) => void;
  setPage: (page: number) => void;
  resetAll: () => void;
};

export function useUrlFilters(): UseUrlFiltersReturn {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("q") ?? "";
  const [searchValue, setSearchValue] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchValue, SEARCH_DEBOUNCE_MS);
  const [previousUrlSearch, setPreviousUrlSearch] = useState(urlSearch);
  if (previousUrlSearch !== urlSearch) {
    setPreviousUrlSearch(urlSearch);
    setSearchValue(urlSearch);
  }

  useEffect(() => {
    const effective =
      debouncedSearch.trim().length >= SEARCH_MIN_CHARS
        ? debouncedSearch.trim()
        : "";
    const current = searchParams.get("q") ?? "";
    if (effective === current) return;

    router.push(`?${updateQuery(searchParams, { q: effective })}`, {
      scroll: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const applyFilter = (updates: Record<string, string | null>) => {
    router.push(`?${updateQuery(searchParams, updates)}`, { scroll: false });
  };

  const setPage = (nextPage: number) => {
    applyFilter({ page: nextPage > 1 ? String(nextPage) : null });
  };

  const resetAll = () => {
    setSearchValue("");
    router.push(pathname, { scroll: false });
  };

  const activeSearch =
    urlSearch.trim().length >= SEARCH_MIN_CHARS ? urlSearch.trim() : undefined;

  return {
    searchValue,
    setSearchValue,
    activeSearch,
    page: parsePage(searchParams.get("page")),
    applyFilter,
    setPage,
    resetAll,
  };
}
