import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import DesignersShell from "@/src/app/[locale]/(main-pages)/designers/components/DesignersShell";
import { LocaleCode } from "@/src/business/constants/localization";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type { Designer, DesignersResult } from "@/src/business/types/designer";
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
  UrlFiltersRouter,
  urlFiltersNavigation as navigation,
  resetUrlFiltersNavigation,
} from "../mocks/url-filters";

const actions = vi.hoisted(() => ({
  fetchDesigners: vi.fn(),
  fetchDesignersCount: vi.fn(),
}));

vi.mock("@/src/app/[locale]/(main-pages)/designers/actions", () => actions);

vi.mock("@/src/business/utils/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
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
    categories: [{ id: "1", value: "sofas", label: "Sofas", hasModels: true }],
  },
  {
    value: "exterior",
    label: "Exterior",
    categories: [
      { id: "2", value: "fences", label: "Fences", hasModels: false },
    ],
  },
  {
    value: "decor",
    label: "Decor",
    categories: [{ id: "3", value: "vases", label: "Vases", hasModels: true }],
  },
];

function createDesigner(designer: Partial<Designer>): Designer {
  return {
    avatar_path: null,
    bio: null,
    created_at: "2026-05-01T10:00:00.000Z",
    id: "designer-1",
    model_count: 3,
    plan_key: "pro",
    username: "demo_studio",
    ...designer,
  };
}

const firstPage: DesignersResult = {
  designers: [
    createDesigner({ id: "designer-1", username: "demo_studio" }),
    createDesigner({
      bio: "Soft furniture.",
      id: "designer-2",
      model_count: 1,
      plan_key: "max",
      username: "anna_studio",
    }),
  ],
  page: 1,
  totalCount: 30,
};

function renderDesigners(search = "", locale = LocaleCode.English) {
  resetUrlFiltersNavigation(search);
  navigation.pathname = `/${locale}/designers`;

  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <NextIntlClientProvider
        locale={locale}
        messages={locale === LocaleCode.Ukrainian ? ua : en}
      >
        <UrlFiltersRouter>
          <DesignersShell categoryGroups={categoryGroups} />
        </UrlFiltersRouter>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

/** What the address says after a press. */
const openedParams = () =>
  Object.fromEntries(new URLSearchParams(window.location.search));

const results = () => screen.getByRole("region", { name: "Designers list" });
const labels = (elements: HTMLElement[]) =>
  elements.map(({ textContent }) => textContent);

beforeEach(() => {
  actions.fetchDesigners.mockReset().mockResolvedValue(firstPage);
  actions.fetchDesignersCount.mockReset().mockResolvedValue(4);
});

describe("DesignersShell", () => {
  it("asks for what the address says and leaves out unknown plans", () => {
    renderDesigners(
      "q=anna&groups=decor&levels=max,gold&sort=models&page=2&utm=mail",
    );

    expect(actions.fetchDesigners).toHaveBeenCalledWith({
      groups: ["decor"],
      levels: ["max"],
      page: 2,
      search: "anna",
      sort: "models",
    });
  });

  it("shows each designer with their models, plan and page", async () => {
    renderDesigners();
    await screen.findByRole("link", { name: "@anna_studio" });

    const [, anna] = within(results()).getAllByRole("article");
    expect(within(anna).getByText("1 model")).toBeTruthy();
    expect(within(anna).getByText("Max")).toBeTruthy();
    expect(within(anna).getByText("Soft furniture.")).toBeTruthy();
    expect(
      within(anna)
        .getByRole("link", { name: "@anna_studio" })
        .getAttribute("href"),
    ).toBe("/en/designers/anna_studio");
  });

  it.each([
    [1, "1 дизайнер"],
    [3, "3 дизайнери"],
    [13, "13 дизайнерів"],
  ])("counts %i in Ukrainian as %j", async (totalCount, count) => {
    actions.fetchDesigners.mockResolvedValue({ ...firstPage, totalCount });

    renderDesigners("", LocaleCode.Ukrainian);

    expect(await screen.findByText(count)).toBeTruthy();
  });

  it("links to the groups that have models, with the rest of the address kept", () => {
    renderDesigners("q=anna&levels=pro&page=2");

    const groups = screen.getByRole("navigation", { name: "Category groups" });
    expect(
      within(groups)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["All", "/en/designers?q=anna&levels=pro"],
      ["Furniture", "/en/designers?q=anna&levels=pro&groups=furniture"],
      ["Decor", "/en/designers?q=anna&levels=pro&groups=decor"],
    ]);
  });

  it("narrows the list to a group without a request for the page", () => {
    renderDesigners("q=anna&groups=furniture&page=2");
    const groups = within(
      screen.getByRole("navigation", { name: "Category groups" }),
    );

    fireEvent.click(groups.getByRole("link", { name: "Decor" }));
    expect(openedParams()).toEqual({ q: "anna", groups: "decor" });

    fireEvent.click(groups.getByRole("link", { name: "All" }));
    expect(openedParams()).toEqual({ q: "anna" });
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it("clears the search at once", () => {
    renderDesigners("q=anna&levels=pro&page=2");

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));

    expect(screen.getByRole("searchbox")).toHaveProperty("value", "");
    expect(openedParams()).toEqual({ levels: "pro" });
  });

  describe("applied filters", () => {
    it("are named as people know them and go one by one", () => {
      renderDesigners("groups=furniture,decor&levels=pro&page=2");
      expect(
        screen.getByRole("button", { name: /^Filters\s*3$/ }),
      ).toBeTruthy();
      const applied = within(
        screen.getByRole("group", { name: "Active filters" }),
      );
      expect(labels(applied.getAllByRole("button"))).toEqual([
        "Furniture",
        "Decor",
        "Pro",
        "Reset filters",
      ]);

      fireEvent.click(
        applied.getByRole("button", { name: "Remove the Furniture filter" }),
      );

      expect(openedParams()).toEqual({ groups: "decor", levels: "pro" });
      expect(document.activeElement).toBe(results());
    });

    it("leave a single group to its chip", () => {
      renderDesigners("groups=decor&levels=pro");
      expect(
        screen.getByRole("button", { name: /^Filters\s*1$/ }),
      ).toBeTruthy();
      const applied = within(
        screen.getByRole("group", { name: "Active filters" }),
      );
      expect(labels(applied.getAllByRole("button"))).toEqual([
        "Pro",
        "Reset filters",
      ]);
      expect(screen.getByRole("link", { current: true }).textContent).toBe(
        "Decor",
      );

      fireEvent.click(applied.getByRole("button", { name: "Reset filters" }));

      expect(openedParams()).toEqual({ groups: "decor" });
    });
  });

  it("applies what is picked in the drawer at once, counted first", async () => {
    renderDesigners("q=anna&sort=models&page=2");
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    const drawer = within(screen.getByRole("dialog", { name: "Filters" }));
    for (const name of ["Decor", "Furniture", "Max", "Free"]) {
      fireEvent.click(drawer.getByRole("checkbox", { name }));
    }
    expect(navigation.pushState).not.toHaveBeenCalled();

    fireEvent.click(
      await drawer.findByRole("button", { name: "Show 4 designers" }),
    );

    expect(actions.fetchDesignersCount).toHaveBeenLastCalledWith({
      groups: ["decor", "furniture"],
      levels: ["max", "free"],
      search: "anna",
    });
    expect(openedParams()).toEqual({
      groups: "decor,furniture",
      levels: "max,free",
      q: "anna",
      sort: "models",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("sorts from the menu and keeps the usual order out of the address", () => {
    const pick = (name: RegExp) => {
      fireEvent.keyDown(screen.getByRole("button", { name: /^Sort/ }), {
        key: "Enter",
      });
      fireEvent.click(screen.getByRole("menuitemradio", { name }));
    };
    renderDesigners("levels=pro&page=2");

    pick(/^Most models/);
    expect(openedParams()).toEqual({ levels: "pro", sort: "models" });
    pick(/^Most popular/);
    expect(openedParams()).toEqual({ levels: "pro" });
  });

  it("starts each page from its top, for the eye and the keyboard", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderDesigners("levels=pro");

    fireEvent.click(await screen.findByRole("link", { name: "Next page" }));

    expect(openedParams()).toEqual({ levels: "pro", page: "2" });
    expect(scrollIntoView.mock.contexts).toEqual([results()]);
    expect(document.activeElement).toBe(results());
  });

  it("says which page the designers are from when the asked one is past the end", async () => {
    renderDesigners("page=99");

    expect(await screen.findByText("Showing 1–2 of 30 designers")).toBeTruthy();
  });

  it("says that nobody has the name, and resets it all", async () => {
    actions.fetchDesigners.mockResolvedValue({
      designers: [],
      page: 1,
      totalCount: 0,
    });
    renderDesigners("q=anna");
    expect(
      await screen.findByText("No designers match “anna”. Try another name."),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Reset everything" }));

    expect(openedParams()).toEqual({});
  });

  it("can be asked for again after a failure", async () => {
    actions.fetchDesigners.mockRejectedValueOnce(new Error("offline"));
    renderDesigners();
    const alert = within(await screen.findByRole("alert"));
    expect(alert.getByText("The designers did not load")).toBeTruthy();

    fireEvent.click(alert.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("link", { name: "@demo_studio" }),
    ).toBeTruthy();
  });
});
