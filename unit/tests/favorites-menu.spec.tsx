import messages from "@/messages/en.json";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import { FavoritesMenu } from "@/src/business/components/Header/FavoritesMenu";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import {
  afterEach,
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
  addCategory,
  addFavorite,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

vi.mock("next/navigation", async () => {
  const { createFavoriteNavigationMock } = await import("../mocks/favorites");
  return createFavoriteNavigationMock();
});

vi.mock("next/image", () => ({ default: () => <span /> }));

const MEMBER = "00000000-0000-4000-8000-00000000a001";
const texts = messages.Favorites.menu;
const { favoriteButton: add, removeFavoriteButton: remove } =
  messages.Catalog.resultsArea.modelCard;

/** «Model 1» has the number 1, and so on. */
const modelId = (number: number) =>
  `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;

function addSavedModels(count: number) {
  for (let number = 1; number <= count; number += 1) {
    addModels(1, { id: modelId(number) });
    addFavorite(MEMBER, modelId(number));
  }
}

/** The menu, and a page with the hearts of these models. */
function renderMenu(...numbersOnPage: number[]) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <FavoritesMenu />
        <main>
          {numbersOnPage.map((number) => (
            <FavoriteModelButton key={number} modelId={modelId(number)} />
          ))}
        </main>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

async function openMenu(label: string) {
  fireEvent.click(await screen.findByRole("button", { name: label }));
  return within(await screen.findByRole("dialog", { name: texts.title }));
}

/** Presses a heart as soon as it can be pressed. */
async function press(find: () => HTMLElement) {
  await waitFor(() =>
    expect(find().getAttribute("aria-disabled")).toBe("false"),
  );
  fireEvent.click(find());
}

const linksOf = (menu: Awaited<ReturnType<typeof openMenu>>) =>
  menu.getAllByRole("link").map((link) => link.getAttribute("href"));

describe("FavoritesMenu", () => {
  beforeEach(() => {
    resetDatabase();
    database.viewerId = MEMBER;
    addCategory("sofas", "Дивани", "Sofas");
    // The menu measures itself, which jsdom cannot do.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists the latest five and leads to all of them", async () => {
    addSavedModels(7);
    // The database gives an author their own archived model as well.
    addModels(1, { id: modelId(8), status: "archived" });
    addFavorite(MEMBER, modelId(8));
    addModels(1, { id: modelId(9) });
    addFavorite("someone-else", modelId(9));
    renderMenu();

    const menu = await openMenu("Favorite models: 7");

    expect(linksOf(menu)).toEqual([
      "/en/catalog/model-7",
      "/en/catalog/model-6",
      "/en/catalog/model-5",
      "/en/catalog/model-4",
      "/en/catalog/model-3",
      "/en/profile/library?tab=favoriteModels",
    ]);
    expect(menu.getAllByRole("link")[0].textContent).toBe("Model 7Sofas");
  });

  it("takes a model out and puts it back in its place", async () => {
    addSavedModels(3);
    renderMenu();
    const menu = await openMenu("Favorite models: 3");
    const heart = () =>
      within(menu.getAllByRole("listitem")[1]).getByRole("button");
    // Behind the open menu, out of reach of screen readers.
    const findCount = (count: number) =>
      screen.findByRole("button", {
        name: `Favorite models: ${count}`,
        hidden: true,
      });

    await press(heart);
    await findCount(2);
    await waitFor(() => expect(heart().getAttribute("aria-label")).toBe(add));
    expect(menu.getAllByRole("listitem")).toHaveLength(3);

    await press(heart);
    await findCount(3);
    await waitFor(() =>
      expect(heart().getAttribute("aria-label")).toBe(remove),
    );
  });

  it("counts a model that is saved on the page and shows it first", async () => {
    addSavedModels(1);
    addModels(1, { id: modelId(2) });
    renderMenu(2);
    await screen.findByRole("button", { name: "Favorite models: 1" });

    await press(() => within(screen.getByRole("main")).getByRole("button"));

    const menu = await openMenu("Favorite models: 2");
    expect(linksOf(menu).slice(0, 2)).toEqual([
      "/en/catalog/model-2",
      "/en/catalog/model-1",
    ]);
  });

  it("says how to save a model when there are none", async () => {
    renderMenu();

    const menu = await openMenu(texts.title);

    await menu.findByText(
      messages.Profile.library.empty.favoriteModels.description,
    );
    expect(linksOf(menu)).toEqual(["/en/catalog"]);
  });

  it("offers to try again when they cannot be read", async () => {
    addSavedModels(1);
    database.broken.add("favorites");
    renderMenu();
    const menu = await openMenu(texts.title);

    const retry = await menu.findByRole(
      "button",
      { name: texts.retry },
      { timeout: 5000 },
    );
    expect(menu.getByRole("alert").textContent).toContain(texts.error);

    database.broken.clear();
    fireEvent.click(retry);
    await menu.findByRole("link", { name: /^Model 1/ });
  });
});
