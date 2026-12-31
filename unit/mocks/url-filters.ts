import { RouterContext } from "next/dist/shared/lib/router-context.shared-runtime";
import type { NextRouter } from "next/router";
import { type ReactNode, createElement, useSyncExternalStore } from "react";
import { vi } from "vitest";

type Router = ReturnType<typeof import("next/navigation").useRouter>;

const pushState = window.history.pushState.bind(window.history);
const readers = new Set<() => void>();

function readAddress(reader: () => void) {
  readers.add(reader);
  return () => readers.delete(reader);
}

/** The address is the one of the test's own window. */
export const urlFiltersNavigation = {
  get pathname() {
    return window.location.pathname;
  },
  set pathname(pathname: string) {
    window.history.replaceState(null, "", pathname + window.location.search);
  },
  get search() {
    return window.location.search;
  },
  set search(search: string) {
    window.history.replaceState(null, "", `?${search}`);
  },
  push: vi.fn<Router["push"]>(),
  replace: vi.fn<Router["replace"]>(),
  refresh: vi.fn<Router["refresh"]>(),
  /** Opens an address without a request: whoever reads it follows at once. */
  pushState: vi.fn<History["pushState"]>((...entry) => {
    pushState(...entry);
    readers.forEach((read) => read());
  }),
};
window.history.pushState = urlFiltersNavigation.pushState;

export function resetUrlFiltersNavigation(search = "") {
  urlFiltersNavigation.pathname = "/en/catalog";
  urlFiltersNavigation.search = search;
  urlFiltersNavigation.push.mockReset();
  urlFiltersNavigation.replace.mockReset();
  urlFiltersNavigation.refresh.mockReset();
  urlFiltersNavigation.pushState.mockClear();
}

/** With it a pressed link asks for its page: `push` is called. */
export function UrlFiltersRouter({ children }: { children: ReactNode }) {
  // Outside of the app's bundle, a link looks for the router of the pages.
  const value = { push: urlFiltersNavigation.push } as unknown as NextRouter;
  return createElement(RouterContext.Provider, { value }, children);
}

export function createUrlFiltersNavigationMock() {
  return {
    useRouter: () => ({
      push: urlFiltersNavigation.push,
      replace: urlFiltersNavigation.replace,
      refresh: urlFiltersNavigation.refresh,
    }),
    usePathname: () => urlFiltersNavigation.pathname,
    useSearchParams: () =>
      new URLSearchParams(
        useSyncExternalStore(readAddress, () => urlFiltersNavigation.search),
      ),
  };
}
