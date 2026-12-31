import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import CategoryTiles from "@/src/business/components/CategoryTiles";
import CreatorsCall from "@/src/business/components/CreatorsCall";
import FeaturedModels from "@/src/business/components/FeaturedModels";
import Hero from "@/src/business/components/Hero";
import PlanLimits from "@/src/business/components/PlanLimits";
import PopularDesigners from "@/src/business/components/PopularDesigners";
import { LocaleCode } from "@/src/business/constants/localization";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { vi } from "vitest";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  render,
  screen,
  within,
} from "../fixtures";
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";
import {
  addCategory,
  addDesigner,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";
import {
  favoriteFixture,
  favoriteMockState,
  resetFavoriteMocks,
} from "../mocks/favorites";

vi.mock("@/src/business/utils/supabase/server", async () => {
  const { createDatabaseClientMock } = await import("../mocks/database");
  return { createClient: async () => createDatabaseClientMock() };
});

vi.mock("@/src/business/utils/supabase/client", async () => {
  const { createFavoriteClientMock } = await import("../mocks/favorites");
  return { createClient: createFavoriteClientMock };
});

vi.mock(
  "@/src/app/[locale]/(main-pages)/catalog/download-actions",
  async () => {
    const { downloadActionMock } = await import("../mocks/model-download-ui");
    return { downloadModelAction: downloadActionMock };
  },
);

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  ...(await import("../mocks/favorites")).createFavoriteNavigationMock(),
}));

vi.mock("next-intl/server", async () =>
  (await import("../mocks/intl-server")).createIntlServerMock(),
);

let browser: ClayBrowser;

beforeEach(() => {
  browser = installClayBrowser();
  resetDatabase();
  resetFavoriteMocks();
  favoriteMockState.user = null;
});

afterEach(() => browser.remove());

async function showHome(locale = LocaleCode.Ukrainian) {
  setRequestLocale(locale);
  favoriteMockState.pathname = `/${locale}`;
  const sections = await Promise.all([
    Hero({ locale }),
    CategoryTiles({ locale }),
    FeaturedModels(),
    PopularDesigners(),
    PlanLimits({ locale }),
    CreatorsCall(),
  ]);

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
        {sections}
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

const section = (name: string) => screen.queryByRole("region", { name });

/** What the items of a section say, spaces evened out. */
const itemsOf = (name: string) =>
  within(section(name)!)
    .getAllByRole("listitem")
    .map((item) => String(item.textContent).replace(/\s+/g, " "));

const linkTo = (name: RegExp | string) =>
  screen.getByRole("link", { name }).getAttribute("href");

describe("the first screen", () => {
  it("counts what is there and leads into the catalog", async () => {
    addDesigner("anna");
    addDesigner("bohdan");
    addDesigner("reader", { can_upload: false });
    addCategory("sofas", "Дивани", "Sofas");
    addModels(21);

    await showHome();

    expect(
      screen
        .getByRole("heading", { level: 1 })
        .textContent?.replace(/\s/g, " "),
    ).toBe("Зліпіть сцену з готових 3D-моделей");
    expect(screen.getByText("21 модель · 2 дизайнери")).toBeTruthy();

    const search = screen.getByRole("searchbox", { name: "Пошук у каталозі" });
    expect(search.getAttribute("name")).toBe("q");
    expect(search.closest("form")?.getAttribute("action")).toBe("/ua/catalog");
    expect(linkTo("Безкоштовні моделі")).toBe("/ua/catalog?plans=free");
    expect(linkTo("GLB")).toBe("/ua/catalog?formats=glb");
    expect(linkTo("FBX")).toBe("/ua/catalog?formats=fbx");
    expect(linkTo("3ds Max")).toBe("/ua/catalog?formats=max");
  });

  it("speaks English and stays in English", async () => {
    addDesigner("anna");
    addCategory("sofas", "Дивани", "Sofas");
    addModels(1);

    await showHome(LocaleCode.English);

    expect(screen.getByText("1 model · 1 designer")).toBeTruthy();
    expect(
      screen
        .getByRole("searchbox", { name: "Search catalog" })
        .closest("form")
        ?.getAttribute("action"),
    ).toBe("/en/catalog");
    expect(linkTo("Free models")).toBe("/en/catalog?plans=free");
  });
});

describe("the sections", () => {
  it("show only categories with published models, the fullest first", async () => {
    addCategory("sofas", "Дивани", "Sofas");
    addCategory("chairs", "Стільці", "Chairs");
    addCategory("tables", "Столи", "Tables");
    addCategory("plants", "Кімнатні рослини", "Indoor plants");
    addModels(1, { category_id: "sofas" });
    addModels(5, { category_id: "chairs", status: "draft" });
    addModels(3, { category_id: "tables" });
    addModels(2, { category_id: "plants" });
    addModels(4, { category_id: "plants", status: "draft" });

    await showHome();

    expect(itemsOf("Категорії")).toEqual([
      "Столи3 моделі",
      "Кімнатні рослини2 моделі",
      "Дивани1 модель",
    ]);
    expect(linkTo(/Кімнатні рослини/)).toBe("/ua/catalog?category=plants");
    // The turntable has no figure of a plant.
    expect(
      within(
        screen.getByRole("group", { name: "Категорія на поворотному столі" }),
      )
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Столи3 моделі", "Дивани1 модель"]);
  });

  it("show featured models in whole rows", async () => {
    addModels(7, { is_featured: true });
    addModels(1);
    addModels(1, { is_featured: true, status: "draft" });

    const { unmount } = await showHome();

    const featured = within(section("Рекомендовані моделі")!);
    expect(
      featured
        .getAllByRole("heading", { level: 3 })
        .map((title) => title.textContent),
    ).toEqual(["Model 7", "Model 6", "Model 5", "Model 4"]);
    expect(linkTo("Model 7")).toBe("/ua/catalog/model-7");
    const [download] = featured.getAllByRole("button", { name: "Завантажити" });
    expect(download.closest("a")).toBeNull();

    unmount();
    database.tables.models.splice(3);
    await showHome();
    expect(section("Рекомендовані моделі")).toBeNull();
  });

  it("show two rows at the most", async () => {
    for (let number = 1; number <= 9; number += 1) {
      addCategory(`category-${number}`, `Категорія ${number}`, "");
      addDesigner(`designer-${number}`);
      addModels(1, {
        category_id: `category-${number}`,
        creator_id: `designer-${number}`,
        is_featured: true,
      });
    }
    addModels(3, { is_featured: true });

    await showHome();

    expect(itemsOf("Категорії")).toHaveLength(8);
    expect(itemsOf("Рекомендовані моделі")).toHaveLength(8);
    expect(itemsOf("Популярні дизайнери")).toHaveLength(6);
  });

  it("show the designers whose models are downloaded the most", async () => {
    addDesigner("newcomer");
    addDesigner("anna", { bio: "Soft furniture." });
    addDesigner("bohdan");
    addModels(1, { creator_id: "anna", download_count: 5 });
    addModels(4, { creator_id: "bohdan", download_count: 2 });
    addModels(1, { creator_id: "bohdan", download_count: 9 });
    addModels(9, { creator_id: "anna", status: "draft", download_count: 99 });

    const { container } = await showHome();

    expect(itemsOf("Популярні дизайнери")).toEqual([
      "B@bohdan5 моделейПідписатися",
      "A@anna1 модельSoft furniture.Підписатися",
    ]);
    expect(linkTo("@bohdan")).toBe("/ua/designers/bohdan");
    // The most downloaded one first, and never more than three.
    const covers = [...container.querySelectorAll<HTMLImageElement>("li img")]
      .map(({ src }) => decodeURIComponent(src).match(/covers\/(\d+)/)?.[1])
      .filter(Boolean);
    expect(covers).toEqual(["6", "2", "3", "1"]);
  });

  it("offer to follow every designer but the reader", async () => {
    const reader = favoriteFixture.user;
    addDesigner("anna", { id: reader.id });
    addDesigner("bohdan");
    addModels(1, { creator_id: reader.id });
    addModels(1, { creator_id: "bohdan" });
    favoriteMockState.user = reader;

    await showHome();

    await screen.findByRole("button", { name: /Підписатися/ });
    const cards = within(section("Популярні дизайнери")!).getAllByRole(
      "listitem",
    );
    expect(
      cards
        .filter((card) => within(card).queryByRole("button"))
        .map((card) => within(card).getByRole("link").textContent),
    ).toEqual(["@bohdan"]);
  });

  it("say what each plan opens, and which one is the reader's", async () => {
    addDesigner("reader", { can_upload: false, plan_key: "pro" });
    addCategory("sofas", "Дивани", "Sofas");
    addModels(4, { minimum_plan: "free" });
    addModels(2, { minimum_plan: "pro" });
    addModels(1, { minimum_plan: "max" });
    addModels(3, { minimum_plan: "free", status: "draft" });

    const { unmount } = await showHome();
    const plans = () =>
      within(section("Плани й ліміти")!)
        .getAllByRole("heading", { level: 3 })
        .map((name) =>
          String(name.closest("li")?.textContent).replace(/\s+/g, " "),
        );

    expect(plans()).toEqual([
      "Free5 завантажень на місяцьБезкоштовні моделі4 з 7 моделей каталогу",
      "Pro25 завантажень на місяцьМоделі Free і Pro6 з 7 моделей каталогу",
      "Max100 завантажень на місяцьУсі моделі7 з 7 моделей каталогу",
    ]);
    expect(screen.getByText(/увійдіть в акаунт/)).toBeTruthy();

    unmount();
    database.viewerId = "reader";
    await showHome();
    expect(plans()[1]).toMatch(/^ProВаш план25 /);
    expect(screen.getAllByText("Ваш план")).toHaveLength(1);
    expect(screen.queryByText(/увійдіть в акаунт/)).toBeNull();
  });

  it("call everybody to publish, each to their own next step", async () => {
    addDesigner("creator");
    addDesigner("reader", { can_upload: false });
    const call = () => within(section("Опублікуйте свою модель")!);
    const access = /Доступ до публікації/;

    const guest = await showHome();
    expect(linkTo("Створити акаунт")).toBe("/ua/signup");
    expect(call().getByText(access)).toBeTruthy();
    guest.unmount();

    database.viewerId = "reader";
    const reader = await showHome();
    expect(call().queryByRole("link")).toBeNull();
    expect(call().getByText(access)).toBeTruthy();
    reader.unmount();

    database.viewerId = "creator";
    await showHome();
    expect(linkTo("Додати модель")).toBe("/ua/profile/uploads/new");
    expect(call().queryByText(access)).toBeNull();
  });
});

describe("with nothing to show", () => {
  /** The search, the plans and the call to publish, and no empty sections. */
  function expectOnlyTheEssentials() {
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(screen.getByRole("searchbox")).toBeTruthy();
    for (const name of [
      "Категорії",
      "Рекомендовані моделі",
      "Популярні дизайнери",
    ])
      expect(section(name)).toBeNull();
    expect(screen.queryByText(/ · /)).toBeNull();
    expect(section("Плани й ліміти")?.textContent).toMatch(
      /Free5.*Pro25.*Max100/,
    );
    expect(screen.queryByText(/каталогу$/)).toBeNull();
    expect(section("Опублікуйте свою модель")).toBeTruthy();
  }

  it("the page of a new marketplace has the essentials", async () => {
    addCategory("sofas", "Дивани", "Sofas");

    await showHome();

    expectOnlyTheEssentials();
  });

  it("so does the page of a database that does not answer", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    database.broken = new Set(["categories", "models", "profiles"]);
    database.viewerId = "reader";

    await showHome();

    expectOnlyTheEssentials();
    expect(log.mock.calls.map(([message]) => message)).toContain(
      "Failed to load the categories",
    );
  });
});
