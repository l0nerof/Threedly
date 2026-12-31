import { useUrlFilters } from "@/src/shared/hooks/use-url-filters";
import { vi } from "vitest";
import {
  act,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  renderHook,
} from "../fixtures";
import {
  urlFiltersNavigation as navigation,
  resetUrlFiltersNavigation,
} from "../mocks/url-filters";

vi.mock("next/navigation", async () =>
  (await import("../mocks/url-filters")).createUrlFiltersNavigationMock(),
);

beforeEach(() => {
  resetUrlFiltersNavigation();
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

/** The addresses that were opened, one after another. */
const opened = () => navigation.pushState.mock.calls.map(([, , url]) => url);

describe("URL search filters", () => {
  it("debounces typing, trims the search and resets pagination while retaining filters", () => {
    resetUrlFiltersNavigation("plans=pro&page=3");
    const { result } = renderHook(() => useUrlFilters());
    act(() => result.current.setSearchValue("  chair  "));
    act(() => vi.advanceTimersByTime(349));
    expect(navigation.pushState).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(opened()).toEqual(["?plans=pro&q=chair"]);
  });

  it("does not commit a search shorter than two characters", () => {
    resetUrlFiltersNavigation("q=chair&page=2");
    const { result } = renderHook(() => useUrlFilters());
    act(() => result.current.setSearchValue("x"));
    act(() => vi.advanceTimersByTime(350));
    expect(opened()).toEqual(["/en/catalog"]);
  });

  it("restores an external URL search without pushing a stale value back", () => {
    resetUrlFiltersNavigation("q=chair");
    const { result, rerender } = renderHook(() => useUrlFilters());
    act(() => result.current.setSearchValue("local typing"));
    navigation.search = "q=sofa";
    rerender();
    expect(result.current.searchValue).toBe("sofa");
    expect(result.current.activeSearch).toBe("sofa");
    act(() => vi.advanceTimersByTime(350));
    expect(navigation.pushState).not.toHaveBeenCalled();
    navigation.search = "q=chair";
    rerender();
    expect(result.current.searchValue).toBe("chair");
    act(() => vi.advanceTimersByTime(350));
    expect(navigation.pushState).not.toHaveBeenCalled();
  });

  it("keeps local typing when only another URL parameter changes", () => {
    resetUrlFiltersNavigation("q=chair");
    const { result, rerender } = renderHook(() => useUrlFilters());
    act(() => result.current.setSearchValue("local typing"));
    navigation.search = "q=chair&plans=max&page=2";
    rerender();
    expect(result.current.searchValue).toBe("local typing");
  });

  it("resets the search with the filters, and brings none of them back", () => {
    resetUrlFiltersNavigation("q=chair&plans=pro&page=3");
    const { result } = renderHook(() => useUrlFilters());
    act(() => result.current.resetAll());
    expect(result.current.searchValue).toBe("");
    act(() => vi.advanceTimersByTime(350));
    expect(opened()).toEqual(["/en/catalog"]);
  });

  it("keeps every one of a few quick presses", () => {
    const { result } = renderHook(() => useUrlFilters());

    act(() => {
      result.current.applyFilter({ plans: "pro" });
      result.current.setSearchValue("chair");
      result.current.applyFilter({ formats: "glb" });
    });
    act(() => vi.advanceTimersByTime(350));

    expect(opened()).toEqual([
      "?plans=pro",
      "?plans=pro&formats=glb",
      "?plans=pro&formats=glb&q=chair",
    ]);
  });

  it("opens nothing for filters that are on already", () => {
    resetUrlFiltersNavigation("plans=pro,max");
    const { result } = renderHook(() => useUrlFilters());

    act(() => result.current.applyFilter({ plans: "pro,max" }));

    expect(navigation.pushState).not.toHaveBeenCalled();
  });

  it("turns pages with the filters kept, and leaves the first one unnumbered", () => {
    resetUrlFiltersNavigation("q=chair&plans=pro&page=2");
    const { result } = renderHook(() => useUrlFilters());
    expect(result.current.page).toBe(2);

    act(() => result.current.setPage(3));
    act(() => result.current.setPage(1));

    expect(opened()).toEqual([
      "?q=chair&plans=pro&page=3",
      "?q=chair&plans=pro",
    ]);
  });

  it("does not navigate after unmount with pending typing", () => {
    const { result, unmount } = renderHook(() => useUrlFilters());
    act(() => result.current.setSearchValue("pending"));
    unmount();
    act(() => vi.advanceTimersByTime(350));
    expect(navigation.pushState).not.toHaveBeenCalled();
  });
});
