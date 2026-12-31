import { vi } from "vitest";

type Router = ReturnType<typeof import("next/navigation").useRouter>;

export const urlFiltersNavigation = {
  search: "",
  pathname: "/en/catalog",
  push: vi.fn<Router["push"]>(),
  replace: vi.fn<Router["replace"]>(),
  refresh: vi.fn<Router["refresh"]>(),
};

export function resetUrlFiltersNavigation(search = "") {
  urlFiltersNavigation.search = search;
  urlFiltersNavigation.pathname = "/en/catalog";
  urlFiltersNavigation.push.mockReset();
  urlFiltersNavigation.replace.mockReset();
  urlFiltersNavigation.refresh.mockReset();
}

export function createUrlFiltersNavigationMock() {
  return {
    useRouter: () => ({
      push: urlFiltersNavigation.push,
      replace: urlFiltersNavigation.replace,
      refresh: urlFiltersNavigation.refresh,
    }),
    usePathname: () => urlFiltersNavigation.pathname,
    useSearchParams: () => new URLSearchParams(urlFiltersNavigation.search),
  };
}
