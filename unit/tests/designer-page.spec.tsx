import messages from "@/messages/en.json";
import DesignerPage, {
  generateMetadata,
} from "@/src/app/[locale]/(main-pages)/designers/[username]/page";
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
} from "../fixtures";
import {
  addDesigner,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";
import {
  urlFiltersNavigation as navigation,
  resetUrlFiltersNavigation,
} from "../mocks/url-filters";

const notFound = vi.hoisted(() => vi.fn());

vi.mock("@/src/business/utils/supabase/server", async () => {
  const { createDatabaseClientMock } = await import("../mocks/database");
  return { createClient: async () => createDatabaseClientMock() };
});

vi.mock("@/src/business/utils/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
}));

vi.mock(
  "@/src/app/[locale]/(main-pages)/catalog/download-actions",
  async () => {
    const { downloadActionMock } = await import("../mocks/model-download-ui");
    return { downloadModelAction: downloadActionMock };
  },
);

vi.mock("next/navigation", async () => ({
  ...(await import("../mocks/url-filters")).createUrlFiltersNavigationMock(),
  notFound,
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
}));

vi.mock("next-intl/server", async () =>
  (await import("../mocks/intl-server")).createIntlServerMock(),
);

type Query = { from?: string | string[]; page?: string };

const propsOf = (username: string, query: Query = {}) => ({
  params: Promise.resolve({ locale: "en", username }),
  searchParams: Promise.resolve(query),
});

async function showDesigner(username: string, query: Query = {}) {
  resetUrlFiltersNavigation(
    new URLSearchParams(
      Object.entries(query).flatMap(([name, value]) =>
        [value].flat().map((one) => [name, one]),
      ),
    ).toString(),
  );
  navigation.pathname = `/en/designers/${username}`;

  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <NextIntlClientProvider locale="en" messages={messages}>
        {await DesignerPage(propsOf(username, query))}
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

const models = () =>
  screen
    .queryAllByRole("heading", { level: 3 })
    .map(({ textContent }) => textContent);

beforeEach(() => {
  resetDatabase();
  notFound.mockReset().mockImplementation(() => {
    throw new Error("NEXT_NOT_FOUND");
  });
});

describe("the designer's page", () => {
  it("introduces the designer and shows only their models, the newest first", async () => {
    addDesigner("anna_studio", { bio: "Soft furniture.", plan_key: "max" });
    addDesigner("demo_studio");
    addModels(1, {
      creator_id: "anna_studio",
      published_at: "2026-05-02T10:00:00.000Z",
    });
    addModels(1, { creator_id: "demo_studio" });
    addModels(1, { creator_id: "anna_studio", download_count: 9 });
    addModels(1, { creator_id: "anna_studio", status: "draft" });

    await showDesigner("anna_studio");

    expect(
      screen.getByRole("heading", { level: 1, name: "@anna_studio" }),
    ).toBeTruthy();
    expect(screen.getByText("Soft furniture.")).toBeTruthy();
    expect(screen.getByText("Max")).toBeTruthy();
    expect(screen.getByText("2 models")).toBeTruthy();
    expect(models()).toEqual(["Model 1", "Model 3"]);
  });

  it("shows every model, a page at a time, each page from its top", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    addDesigner("anna_studio");
    addModels(13, { creator_id: "anna_studio" });

    const { unmount } = await showDesigner("anna_studio", { from: "/catalog" });
    expect(screen.getByText("13 models")).toBeTruthy();
    expect(models()).toHaveLength(12);
    fireEvent.click(screen.getByRole("link", { name: "Next page" }));

    const section = screen.getByRole("region", { name: "Models" });
    expect(navigation.push).toHaveBeenCalledWith("?from=%2Fcatalog&page=2", {
      scroll: false,
    });
    expect(scrollIntoView.mock.contexts).toEqual([section]);
    expect(document.activeElement).toBe(section);
    unmount();

    await showDesigner("anna_studio", { page: "2" });
    expect(models()).toHaveLength(1);
    expect(screen.getByText("Showing 13–13 of 13 models")).toBeTruthy();
  });

  it.each([
    [undefined, "All designers", "/en/designers"],
    ["/catalog", "Back", "/en/catalog"],
    ["/catalog/cloud-sofa", "Back", "/en/catalog/cloud-sofa"],
    ["/profile/library", "Back", "/en/profile/library"],
    [
      "/profile/library?tab=subscriptions",
      "Back",
      "/en/profile/library?tab=subscriptions",
    ],
    ["/profile/library/evil", "All designers", "/en/designers"],
    ["/profile/settings", "All designers", "/en/designers"],
    ["https://evil.test/catalog", "All designers", "/en/designers"],
    ["//evil.test", "All designers", "/en/designers"],
    [["/catalog", "/catalog"], "All designers", "/en/designers"],
  ])("from %j leads back with %j to %j", async (from, name, href) => {
    addDesigner("anna_studio");

    await showDesigner("anna_studio", from ? { from } : {});

    expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
  });

  it("says that there are no models yet and offers other designers", async () => {
    addDesigner("anna_studio");

    await showDesigner("anna_studio");

    expect(screen.getByText("0 models")).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "No models yet" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Browse other designers" })
        .getAttribute("href"),
    ).toBe("/en/designers");
  });

  it("is missing for an unknown name and for those who may not publish", async () => {
    addDesigner("reader", { can_upload: false });

    for (const username of ["nobody", "reader"]) {
      await expect(DesignerPage(propsOf(username))).rejects.toThrow(
        "NEXT_NOT_FOUND",
      );
    }
  });

  it("is not called missing when the designer could not be read", async () => {
    database.broken.add("profiles");

    await expect(DesignerPage(propsOf("anna_studio"))).rejects.toThrow(
      "profiles cannot be read",
    );
    expect(notFound).not.toHaveBeenCalled();
  });

  it("tells browsers and search engines who it is about", async () => {
    addDesigner("anna_studio", { bio: "Soft furniture." });
    addDesigner("demo_studio");

    expect(await generateMetadata(propsOf("anna_studio"))).toEqual({
      title: "@anna_studio - designer on Threedly",
      description: "Soft furniture.",
    });
    expect(await generateMetadata(propsOf("demo_studio"))).toEqual({
      title: "@demo_studio - designer on Threedly",
      description: "Models by @demo_studio in the Threedly catalog.",
    });
    expect(await generateMetadata(propsOf("nobody"))).toEqual({
      title: "There is no such designer",
    });
  });
});
