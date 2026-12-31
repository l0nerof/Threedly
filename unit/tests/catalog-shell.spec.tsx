import messages from "@/messages/en.json";
import CatalogShell from "@/src/app/[locale]/(main-pages)/catalog/components/CatalogShell";
import type {
  CatalogModel,
  CatalogModelsResult,
} from "@/src/business/types/catalog";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type { Enums } from "@/src/business/types/database.generated";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import {
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
  within,
} from "../fixtures";
import {
  addDesigner,
  addDownload,
  database,
  resetDatabase,
} from "../mocks/database";
import {
  UrlFiltersRouter,
  urlFiltersNavigation as navigation,
  resetUrlFiltersNavigation,
} from "../mocks/url-filters";

const actions = vi.hoisted(() => ({
  fetchCatalogModels: vi.fn(),
  fetchCatalogModelsCount: vi.fn(),
}));

vi.mock("@/src/app/[locale]/(main-pages)/catalog/actions", () => actions);

vi.mock(
  "@/src/app/[locale]/(main-pages)/catalog/download-actions",
  async () => {
    const { downloadActionMock } = await import("../mocks/model-download-ui");
    return { downloadModelAction: downloadActionMock };
  },
);

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

vi.mock("next/navigation", async () => ({
  ...(await import("../mocks/url-filters")).createUrlFiltersNavigationMock(),
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
}));

const categoryGroups: CategoryGroupOption[] = [
  {
    value: "furniture",
    label: "Furniture",
    categories: [
      { id: "1", value: "chairs", label: "Chairs", modelsCount: 3 },
      { id: "2", value: "sofas", label: "Sofas", modelsCount: 3 },
      { id: "3", value: "beds", label: "Beds", modelsCount: 0 },
    ],
  },
  {
    value: "decor",
    label: "Decor",
    categories: [{ id: "4", value: "vases", label: "Vases", modelsCount: 3 }],
  },
  {
    value: "exterior",
    label: "Exterior",
    categories: [{ id: "5", value: "fences", label: "Fences", modelsCount: 0 }],
  },
];

const manyCategoryGroups: CategoryGroupOption[] = [
  categoryGroups[0],
  {
    value: "lighting",
    label: "Lighting",
    categories: [
      "Table lamps",
      "Floor lamps",
      "Chandeliers",
      "Sconces",
      "Spotlights",
      "Garlands",
      "Candles",
      "Lanterns",
      "Ceiling lamps",
      "Neon signs",
    ].map((label) => ({ id: label, value: label, label, modelsCount: 3 })),
  },
];

function createModel(number: number): CatalogModel {
  return {
    cover_image_path: "/cover.webp",
    description_en: null,
    description_ua: null,
    download_count: number,
    file_format: "glb",
    id: `model-${number}`,
    is_featured: false,
    minimum_plan: "free",
    published_at: "2026-05-01T10:00:00.000Z",
    slug: `chair-${number}`,
    title_en: `Chair ${number}`,
    title_ua: `Стілець ${number}`,
  };
}

const firstPage: CatalogModelsResult = {
  models: [createModel(1), createModel(2)],
  page: 1,
  totalCount: 30,
};

function renderCatalog(search = "", groups = categoryGroups) {
  resetUrlFiltersNavigation(search);

  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <NextIntlClientProvider locale="en" messages={messages}>
        <UrlFiltersRouter>
          <CatalogShell categoryGroups={groups} />
        </UrlFiltersRouter>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

/** Someone with the first model of the page downloaded this month. */
function signIn(plan_key: Enums<"plan_key">) {
  const id = "00000000-0000-4000-8000-000000000001";
  addDesigner("reader", { id, plan_key });
  addDownload(id, firstPage.models[0].id);
  database.viewerId = id;
}

/** What the address says after a press. */
const openedParams = () =>
  Object.fromEntries(new URLSearchParams(window.location.search));

const results = () => screen.getByRole("region", { name: "Catalog models" });
const heading = () => screen.getByRole("heading", { level: 1 }).textContent;
const groupLinks = () =>
  within(screen.getByRole("navigation", { name: "Category groups" }));
const labels = (elements: HTMLElement[]) =>
  elements.map(({ textContent }) => textContent);

function openFilters() {
  fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
  const drawer = within(screen.getByRole("dialog", { name: "Filters" }));
  const checkbox = (name: string) => drawer.getByRole("checkbox", { name });

  return {
    drawer,
    toggle: (name: string) => fireEvent.click(checkbox(name)),
    isPicked: (name: string) =>
      checkbox(name).getAttribute("aria-checked") === "true",
    categories: () =>
      labels(
        within(
          drawer.getByRole("group", { name: "Categories" }),
        ).queryAllByRole("checkbox"),
      ),
  };
}

beforeEach(() => {
  resetDatabase();
  actions.fetchCatalogModels.mockReset().mockResolvedValue(firstPage);
  actions.fetchCatalogModelsCount.mockReset().mockResolvedValue(12);
});

describe("CatalogShell", () => {
  describe("heading", () => {
    it.each([
      ["", "Catalog"],
      ["group=decor", "Decor"],
      ["category=chairs", "Chairs"],
      ["category=garden-lamps", "Garden Lamps"],
      ["category=chairs,sofas", "Catalog"],
      ["group=furniture,decor", "Catalog"],
    ])("for %j is %j", (search, name) => {
      renderCatalog(search);

      expect(heading()).toBe(name);
    });
  });

  describe("category groups", () => {
    it("link to a group with the search and the other filters kept", () => {
      renderCatalog("q=oak&plans=pro&category=chairs&page=2");

      const href = (name: string) =>
        groupLinks().getByRole("link", { name }).getAttribute("href");
      expect(href("Decor")).toBe("/en/catalog?q=oak&plans=pro&group=decor");
      expect(href("All")).toBe("/en/catalog?q=oak&plans=pro");
    });

    it("narrow the list without a request for the page, and keep what was pressed before them", () => {
      renderCatalog("q=oak&category=chairs&page=2");
      // This filter is in the address, and the list has yet to follow it.
      navigation.search = "q=oak&category=chairs&plans=pro";

      fireEvent.click(groupLinks().getByRole("link", { name: "Decor" }));

      expect(openedParams()).toEqual({
        q: "oak",
        plans: "pro",
        group: "decor",
      });
      expect(navigation.push).not.toHaveBeenCalled();
    });

    it.each([
      ["", ["All"]],
      ["plans=pro", ["All"]],
      ["group=decor", ["Decor"]],
      ["category=chairs", ["Furniture"]],
      ["category=chairs,vases", ["Furniture", "Decor"]],
    ])("for %j mark %j", (search, current) => {
      renderCatalog(search);

      expect(
        labels(groupLinks().getAllByRole("link", { current: true })),
      ).toEqual(current);
    });

    it("leave out the ones without models, unless one is picked", () => {
      const { unmount } = renderCatalog();
      expect(labels(groupLinks().getAllByRole("link"))).toEqual([
        "All",
        "Furniture",
        "Decor",
      ]);
      expect(openFilters().categories()).toEqual([
        "Furniture",
        "Chairs",
        "Sofas",
        "Decor",
        "Vases",
      ]);
      unmount();

      renderCatalog("category=fences");
      expect(
        labels(groupLinks().getAllByRole("link", { current: true })),
      ).toEqual(["Exterior"]);
      expect(openFilters().isPicked("Fences")).toBe(true);
    });
  });

  describe("panel beside the list", () => {
    const panel = () =>
      within(screen.getByRole("complementary", { name: "Filters" }));
    const tick = (name: string) =>
      fireEvent.click(panel().getByRole("checkbox", { name }));
    const ticks = () =>
      Object.fromEntries(
        within(panel().getByRole("group", { name: "Categories" }))
          .getAllByRole("checkbox")
          .map((box) => [
            box.closest("div")?.querySelector("label")?.textContent,
            box.getAttribute("aria-checked"),
          ]),
      );

    it("narrows the list as soon as something is ticked", () => {
      renderCatalog("q=oak&sort=fresh&plans=pro&page=3");

      tick("GLB");

      expect(openedParams()).toEqual({
        q: "oak",
        sort: "fresh",
        plans: "pro",
        formats: "glb",
      });
    });

    it.each([
      [
        "category=sofas",
        { Furniture: "mixed", Chairs: "false", Sofas: "true", Decor: "false" },
      ],
      [
        "group=furniture",
        { Furniture: "true", Chairs: "true", Sofas: "true", Decor: "false" },
      ],
      [
        "category=vases",
        { Furniture: "false", Chairs: "false", Sofas: "false", Decor: "true" },
      ],
    ])("shows how much of each group is picked by %j", (search, expected) => {
      renderCatalog(search);

      expect(ticks()).toMatchObject(expected);
    });

    it("ticks what is left of a group", () => {
      renderCatalog("category=sofas");

      tick("Furniture");

      expect(openedParams()).toEqual({ group: "furniture" });
    });

    it("says how many models each category has", () => {
      renderCatalog();
      const box = panel().getByRole("checkbox", { name: "Chairs" });

      expect(
        document.getElementById(box.getAttribute("aria-describedby") ?? "")
          ?.textContent,
      ).toBe("3 models");
    });

    it("folds the groups of a long tree, but not the one in use", () => {
      renderCatalog("category=Sconces", [
        ...manyCategoryGroups,
        categoryGroups[1],
      ]);
      const fold = (name: string) =>
        panel().getByRole("button", {
          name: `${name}: categories of the group`,
        });

      expect(fold("Furniture").getAttribute("aria-expanded")).toBe("false");
      expect(fold("Lighting").getAttribute("aria-expanded")).toBe("true");
      fireEvent.click(fold("Furniture"));
      expect(ticks()).toMatchObject({ Chairs: "false", Sconces: "true" });
    });

    it("takes all the filters off, and only them", () => {
      renderCatalog("q=oak&sort=fresh&category=sofas&plans=pro&formats=glb");

      fireEvent.click(panel().getByRole("button", { name: "Reset" }));

      expect(openedParams()).toEqual({ q: "oak", sort: "fresh" });
    });

    it("has nothing to take off at first", () => {
      renderCatalog();

      expect(panel().queryByRole("button", { name: "Reset" })).toBeNull();
    });
  });

  describe("filters drawer", () => {
    it("applies everything picked at once, on Show", async () => {
      renderCatalog("q=oak&sort=fresh&page=3");
      const { drawer, toggle } = openFilters();
      toggle("GLB");
      toggle("Pro");
      toggle("Free");
      toggle("Chairs");
      expect(navigation.pushState).not.toHaveBeenCalled();

      fireEvent.click(
        await drawer.findByRole("button", { name: "Show 12 models" }),
      );

      expect(openedParams()).toEqual({
        q: "oak",
        sort: "fresh",
        category: "chairs",
        plans: "pro,free",
        formats: "glb",
      });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });

    it("opens with the filters of the page and forgets unapplied picks", async () => {
      renderCatalog("plans=pro");
      const first = openFilters();
      expect(first.isPicked("Pro")).toBe(true);
      first.toggle("Pro");
      first.toggle("GLB");
      fireEvent.click(
        first.drawer.getByRole("button", { name: "Close filters" }),
      );
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

      const second = openFilters();
      expect(second.isPicked("Pro")).toBe(true);
      expect(second.isPicked("GLB")).toBe(false);
      expect(navigation.pushState).not.toHaveBeenCalled();
    });

    it("counts what the picks would leave", async () => {
      actions.fetchCatalogModelsCount.mockImplementation(
        async ({ plans }: { plans: string[] }) =>
          plans.includes("max") ? 1 : 12,
      );
      renderCatalog("q=oak");
      const { drawer, toggle } = openFilters();
      await drawer.findByRole("button", { name: "Show 12 models" });

      toggle("Max");

      await drawer.findByRole("button", { name: "Show 1 model" });
      expect(actions.fetchCatalogModelsCount).toHaveBeenLastCalledWith(
        expect.objectContaining({ plans: ["max"], search: "oak" }),
      );
    });

    it("still applies the picks when they cannot be counted", async () => {
      actions.fetchCatalogModelsCount.mockRejectedValue(new Error("offline"));
      renderCatalog();
      await screen.findByText("30 models");
      const { drawer, toggle } = openFilters();
      toggle("Pro");

      fireEvent.click(
        await drawer.findByRole("button", { name: "Show models" }),
      );

      expect(openedParams()).toEqual({ plans: "pro" });
    });

    it("replaces single categories with whole groups and back", async () => {
      renderCatalog("category=chairs");
      const { drawer, toggle, isPicked } = openFilters();

      toggle("Decor");
      expect(isPicked("Chairs")).toBe(false);
      toggle("Sofas");
      expect(isPicked("Decor")).toBe(false);
      toggle("Decor");
      toggle("Furniture");
      fireEvent.click(
        await drawer.findByRole("button", { name: "Show 12 models" }),
      );

      expect(openedParams()).toEqual({ group: "decor,furniture" });
    });

    it("clears the picks without leaving", () => {
      renderCatalog("plans=pro&formats=glb");
      const { drawer, isPicked } = openFilters();
      const reset = drawer.getByRole("button", { name: "Reset" });

      fireEvent.click(reset);

      expect(isPicked("Pro")).toBe(false);
      expect(isPicked("GLB")).toBe(false);
      expect(reset).toHaveProperty("disabled", true);
      expect(navigation.pushState).not.toHaveBeenCalled();
    });

    it("searches long lists by the name of a category or of its group", () => {
      renderCatalog("", manyCategoryGroups);
      const { drawer, categories } = openFilters();
      const search = (value: string) =>
        fireEvent.change(
          drawer.getByRole("searchbox", { name: "Search categories" }),
          { target: { value } },
        );

      search(" LAMPS ");
      expect(categories()).toEqual([
        "Lighting",
        "Table lamps",
        "Floor lamps",
        "Ceiling lamps",
      ]);
      search("furn");
      expect(categories()).toEqual(["Furniture", "Chairs", "Sofas"]);
      search("rug");
      expect(categories()).toEqual([]);
      expect(drawer.getByText("No matching categories.")).toBeTruthy();
    });

    it("does not offer a search through a few categories", () => {
      renderCatalog();

      expect(openFilters().drawer.queryByRole("searchbox")).toBeNull();
    });
  });

  describe("what the member's plan opens", () => {
    it("is all that stays in the list at one press, and another brings the rest back", async () => {
      signIn("pro");
      const name = "Included in my Pro plan";
      const { unmount } = renderCatalog(
        "q=oak&plans=pro,max&formats=glb&page=2",
      );
      fireEvent.click(
        await screen.findByRole("checkbox", { name, checked: false }),
      );
      expect(openedParams()).toEqual({
        q: "oak",
        plans: "free,pro",
        formats: "glb",
      });
      unmount();

      renderCatalog("plans=pro,free&formats=glb");
      fireEvent.click(
        await screen.findByRole("checkbox", { name, checked: true }),
      );
      expect(openedParams()).toEqual({ formats: "glb" });
    });

    it("is picked in the drawer together with its plans", async () => {
      signIn("pro");
      const name = "Included in my Pro plan";
      renderCatalog();
      await screen.findByRole("checkbox", { name });
      const { drawer, toggle, isPicked } = openFilters();
      toggle("GLB");

      toggle(name);
      expect(["Free", "Pro", "Max"].map(isPicked)).toEqual([true, true, false]);
      toggle("Free");
      expect(isPicked(name)).toBe(false);
      toggle("Free");
      expect(isPicked(name)).toBe(true);
      expect(navigation.pushState).not.toHaveBeenCalled();
      fireEvent.click(
        await drawer.findByRole("button", { name: "Show 12 models" }),
      );

      expect(openedParams()).toEqual({ plans: "pro,free", formats: "glb" });
    });

    it("is the free models alone on the Free plan", async () => {
      signIn("free");
      renderCatalog("plans=pro");
      fireEvent.click(
        await screen.findByRole("checkbox", {
          name: "Included in my Free plan",
          checked: false,
        }),
      );

      expect(openedParams()).toEqual({ plans: "free" });
    });

    it("is not asked about on the plan that opens everything", async () => {
      signIn("max");
      renderCatalog();
      // By then the plan is known.
      await screen.findByRole("button", { name: "Download again" });

      expect(screen.queryByRole("checkbox", { name: /my .* plan/ })).toBeNull();
    });

    it("is not asked about of guests", async () => {
      renderCatalog();
      await screen.findAllByRole("link", { name: "Sign in to download" });

      expect(screen.queryByRole("checkbox", { name: /my .* plan/ })).toBeNull();
    });
  });

  describe("applied filters", () => {
    const applied = () =>
      within(screen.getByRole("group", { name: "Active filters" }));

    it("go one by one and leave the focus on the models", () => {
      renderCatalog("q=oak&category=chairs,sofas&plans=pro&page=2");

      fireEvent.click(
        applied().getByRole("button", { name: "Remove the Sofas filter" }),
      );

      expect(openedParams()).toEqual({
        q: "oak",
        category: "chairs",
        plans: "pro",
      });
      expect(document.activeElement).toBe(results());
    });

    it("go together, without the search, the order and the group", () => {
      renderCatalog("q=oak&sort=fresh&group=decor&plans=pro,free&formats=glb");

      fireEvent.click(applied().getByRole("button", { name: "Reset filters" }));

      expect(openedParams()).toEqual({
        q: "oak",
        sort: "fresh",
        group: "decor",
      });
    });

    it("name several groups, while one is only marked among the groups", () => {
      const { unmount } = renderCatalog("group=decor");
      expect(
        screen.queryByRole("group", { name: "Active filters" }),
      ).toBeNull();
      expect(screen.getByRole("button", { name: "Filters" })).toBeTruthy();
      unmount();

      renderCatalog("group=furniture,decor");
      expect(labels(applied().getAllByRole("button"))).toEqual([
        "Furniture",
        "Decor",
        "Reset filters",
      ]);
      expect(
        screen.getByRole("button", { name: /^Filters\s*2$/ }),
      ).toBeTruthy();
      fireEvent.click(applied().getByRole("button", { name: "Reset filters" }));
      expect(openedParams()).toEqual({});
    });
  });

  describe("search", () => {
    const field = () =>
      screen.getByRole<HTMLInputElement>("searchbox", {
        name: "Search catalog",
      });

    it("clears and stays in its field", () => {
      renderCatalog("q=oak&plans=pro");
      expect(field().value).toBe("oak");

      fireEvent.click(screen.getByRole("button", { name: "Clear search" }));

      expect(field().value).toBe("");
      expect(document.activeElement).toBe(field());
      expect(openedParams()).toEqual({ plans: "pro" });
    });

    it("leads to the models on Enter", () => {
      renderCatalog();
      field().focus();

      fireEvent.submit(screen.getByRole("search"));

      expect(document.activeElement).toBe(results());
    });
  });

  it("sorts from the menu and keeps the usual order out of the address", () => {
    renderCatalog("sort=fresh&page=2");

    fireEvent.keyDown(
      screen.getByRole("button", { name: "Sort: Newest arrivals" }),
      { key: "Enter" },
    );
    expect(
      screen
        .getByRole("menuitemradio", { name: /^Newest arrivals/ })
        .getAttribute("aria-checked"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("menuitemradio", { name: /^Popular/ }));
    expect(openedParams()).toEqual({ sort: "downloads" });

    fireEvent.keyDown(screen.getByRole("button", { name: /^Sort/ }), {
      key: "Enter",
    });
    fireEvent.click(
      screen.getByRole("menuitemradio", { name: /^Recommended/ }),
    );
    expect(openedParams()).toEqual({});
  });

  describe("models", () => {
    it("are announced as busy until they arrive, then counted", async () => {
      let arrive!: (result: CatalogModelsResult) => void;
      actions.fetchCatalogModels.mockReturnValue(
        new Promise<CatalogModelsResult>((resolve) => {
          arrive = resolve;
        }),
      );
      renderCatalog();
      expect(results().getAttribute("aria-busy")).toBe("true");

      arrive(firstPage);

      expect(await screen.findByText("30 models")).toBeTruthy();
      expect(results().getAttribute("aria-busy")).toBe("false");
      expect(labels(within(results()).getAllByRole("heading"))).toEqual([
        "Chair 1",
        "Chair 2",
      ]);
    });

    it("start each page from its top, for the eye and the keyboard", async () => {
      const scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView;
      renderCatalog("sort=fresh");

      fireEvent.click(await screen.findByRole("link", { name: "Next page" }));

      expect(openedParams()).toEqual({ sort: "fresh", page: "2" });
      expect(scrollIntoView.mock.contexts).toEqual([results()]);
      expect(document.activeElement).toBe(results());
    });

    it("say which page they are from when the asked one is past the end", async () => {
      renderCatalog("page=99");

      expect(await screen.findByText("Showing 1–2 of 30 models")).toBeTruthy();
      expect(screen.getByRole("link", { current: "page" }).textContent).toBe(
        "1",
      );
    });

    it.each(["page=abc", "page=0", "page=-2"])(
      "come from the first page for %j",
      (search) => {
        renderCatalog(search);

        expect(actions.fetchCatalogModels).toHaveBeenCalledWith(
          expect.objectContaining({ page: 1 }),
        );
      },
    );

    it("can be asked for again after a failure", async () => {
      actions.fetchCatalogModels.mockRejectedValueOnce(new Error("offline"));
      renderCatalog();

      fireEvent.click(
        within(await screen.findByRole("alert")).getByRole("button", {
          name: "Try again",
        }),
      );

      expect(document.activeElement).toBe(results());
      expect(await screen.findByRole("link", { name: "Chair 1" })).toBeTruthy();
      expect(screen.queryByRole("alert")).toBeNull();
    });
  });

  describe("an empty list", () => {
    beforeEach(() => {
      actions.fetchCatalogModels.mockResolvedValue({
        models: [],
        page: 1,
        totalCount: 0,
      });
    });

    it.each([
      ["q=oak", "No models match “oak”. Try another word."],
      ["plans=pro", "No models match these filters. Remove some of them."],
      [
        "q=oak&group=decor",
        "No models match “oak” with these filters. Try another word or remove some filters.",
      ],
    ])("for %j says why, and resets it all", async (search, reason) => {
      renderCatalog(search);
      expect(await screen.findByText(reason)).toBeTruthy();

      fireEvent.click(screen.getByRole("button", { name: "Reset everything" }));

      expect(openedParams()).toEqual({});
      expect(document.activeElement).toBe(results());
    });

    it("has nothing to reset in a catalog without models", async () => {
      renderCatalog();

      expect(
        await screen.findByText("There are no models in the catalog yet."),
      ).toBeTruthy();
      expect(
        screen.queryByRole("button", { name: "Reset everything" }),
      ).toBeNull();
    });
  });
});
