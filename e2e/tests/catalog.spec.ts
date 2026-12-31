import { expect, test } from "../fixtures";
import { STORAGE_STATE_PATH, isDemoSessionAvailable } from "../global-setup";

test.describe("catalog", () => {
  test("on a phone the drawer narrows the list, and its filters come off one by one", async ({
    catalogPage,
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await catalogPage.open();
    await catalogPage.expectLoaded();

    await catalogPage.filterBy("GLB", "Pro");
    await expect(page).toHaveURL(/\/ua\/catalog\?plans=pro&formats=glb$/);
    await catalogPage.expectEveryCardToHave("GLB", "Pro");

    await catalogPage.removeFilter("Pro");
    await expect(page).toHaveURL(/\/ua\/catalog\?formats=glb$/);
    await catalogPage.expectEveryCardToHave("GLB");

    await catalogPage.resetFilters();
    await expect(page).toHaveURL(/\/ua\/catalog$/);
    await expect(catalogPage.appliedFilters).toBeHidden();
  });

  test("a ticked category narrows the search at once, and Back takes the tick off", async ({
    catalogPage,
    page,
  }) => {
    await catalogPage.open();
    await catalogPage.expectLoaded();
    await catalogPage.searchInput.fill("lamp");
    await expect(page).toHaveURL(/\/ua\/catalog\?q=lamp$/);

    await catalogPage.tick("Світильники");
    await expect(page).toHaveURL(/\/ua\/catalog\?q=lamp&category=lighting$/);
    await catalogPage.expectLoaded("Світильники");
    await catalogPage.expectEveryCardToHave("Lamp");

    await page.goBack();
    await catalogPage.expectLoaded();
    await catalogPage.expectTicked("Світильники", false);
    await expect(catalogPage.searchInput).toHaveValue("lamp");
  });

  test("the word for a table finds the tables and not the chairs", async ({
    catalogPage,
    page,
  }) => {
    await catalogPage.open();
    await catalogPage.expectLoaded();

    // «Стіл» also begins «Стільці».
    await catalogPage.searchInput.fill("стіл");
    await expect(page).toHaveURL(/\/ua\/catalog\?q=/);
    await catalogPage.expectCount("14 моделей");
    await expect(catalogPage.cards.filter({ hasText: "Chair" })).toHaveCount(0);
  });

  test("a category from a link names the page until it is taken off", async ({
    catalogPage,
  }) => {
    await catalogPage.open("?category=chairs");
    await catalogPage.expectLoaded("Стільці");
    await catalogPage.expectTicked("Меблі", "mixed");

    await catalogPage.tick("Стільці");
    await catalogPage.expectLoaded();
    await catalogPage.expectTicked("Меблі", false);
  });

  // Not the chairs: the tests that write to the database publish theirs there.
  test("paging shows every model once", async ({ catalogPage, page }) => {
    await catalogPage.open("?category=sofas,tables");
    await catalogPage.expectLoaded();

    const names = await catalogPage.readAllPages();

    expect(names.length).toBeGreaterThan(12);
    expect(
      names.filter((name, index) => names.indexOf(name) !== index),
    ).toEqual([]);
    await expect(page.getByText(`із ${names.length}`)).toBeVisible();
  });

  test("every page opens from the top of the list, a short last one too", async ({
    catalogPage,
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await catalogPage.open("?category=sofas,tables");
    await catalogPage.expectLoaded();

    await catalogPage.openPage(2);
    await catalogPage.expectListFromItsTop();

    await catalogPage.openPage(3);
    await expect(catalogPage.cards).toHaveCount(4);
    await catalogPage.expectListFromItsTop();
  });

  test("a card's model comes alive under the mouse, one at a time", async ({
    catalogPage,
    page,
  }) => {
    await catalogPage.open();
    await catalogPage.expectLoaded();
    await catalogPage.expectNoLiveCover();

    await catalogPage.expectLiveCover(0);
    await catalogPage.expectLiveCover(1);

    await page.mouse.move(0, 0);
    await catalogPage.expectNoLiveCover();
  });

  test("a quick view stands in 3D over the list and leads on to the model's page", async ({
    catalogPage,
    modelPage,
    page,
    quickView,
  }) => {
    const title = "Curved Studio Sofa";
    await catalogPage.open("?category=sofas");
    await catalogPage.expectLoaded("Дивани");

    await quickView.open(title);
    await expect(modelPage.stage.locator("canvas")).toBeVisible();
    await modelPage.expectFact("Формат", "GLB");
    await modelPage.expectFact("Полігони", "84 000");

    await page.keyboard.press("Escape");
    await quickView.expectClosed();
    await expect(quickView.opener(title)).toBeFocused();

    await page.keyboard.press("Enter");
    await quickView.pageLink.click();
    await modelPage.expectLoaded(title);
    await quickView.expectClosed();
  });

  test("a guest's heart leads to the login, which knows the way back", async ({
    catalogPage,
    loginPage,
    page,
  }) => {
    await catalogPage.open("?category=sofas");
    await catalogPage.expectLoaded("Дивани");

    await catalogPage.cards
      .first()
      .getByRole("link", { name: /^Додати в улюблені/ })
      .click();

    await loginPage.expectLoaded();
    expect(new URL(page.url()).searchParams.get("next")).toBe(
      "/catalog?category=sofas",
    );
  });

  test("fits the widths between a phone and a laptop", async ({
    catalogPage,
    page,
  }) => {
    await catalogPage.open();
    await catalogPage.expectLoaded();
    for (const width of [640, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await catalogPage.expectNoSideScroll();
    }
  });

  test("a list with nothing in it leads back to the whole catalog", async ({
    catalogPage,
    page,
  }) => {
    await catalogPage.open("?q=nothing-like-this&plans=pro");
    await expect(
      page.getByRole("heading", { name: "Нічого не знайшли" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Скинути все" }).click();

    await expect(page).toHaveURL(/\/ua\/catalog$/);
    await expect(catalogPage.searchInput).toHaveValue("");
    await expect(catalogPage.cards).not.toHaveCount(0);
  });
});

test.describe("catalog of a member", () => {
  test.skip(!isDemoSessionAvailable(), "Demo user session is unavailable");
  test.use({ storageState: STORAGE_STATE_PATH });

  test("one press leaves only what the plan opens, and the drawer offers the same on a phone", async ({
    catalogPage,
    page,
  }) => {
    const name = "Доступні на моєму плані Pro";
    const pill = page.getByRole("checkbox", { name, exact: true });
    const locked = catalogPage.cards.getByRole("link", { name: /план Max/ });
    await catalogPage.open("?category=sofas,tables");
    await catalogPage.expectCount("28 моделей");
    await expect(locked).not.toHaveCount(0);

    await pill.click();
    await catalogPage.expectCount("22 моделі");
    await expect(locked).toHaveCount(0);

    await page.reload();
    await expect(pill).toBeChecked();
    await pill.click();
    await catalogPage.expectCount("28 моделей");

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(pill).toBeHidden();
    await catalogPage.filterBy(name);
    await catalogPage.expectCount("22 моделі");
  });
});
