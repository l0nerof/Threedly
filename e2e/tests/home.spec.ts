import { expect, test } from "../fixtures";
import { STORAGE_STATE_PATH, isDemoSessionAvailable } from "../global-setup";

test.describe("home page", () => {
  test("the search on the first screen opens its results in the catalog", async ({
    catalogPage,
    homePage,
    page,
  }) => {
    await homePage.open();
    await homePage.searchFor("lamp");

    await expect(page).toHaveURL(/\/ua\/catalog\?q=lamp$/);
    await catalogPage.expectLoaded();
    await catalogPage.expectEveryModelToHave("Lamp");
    await expect(catalogPage.searchInput).toHaveValue("lamp");
  });

  test("a category picked for the turntable leads to its models", async ({
    catalogPage,
    homePage,
  }) => {
    await homePage.open();
    await homePage.pickCategory("Столи");
    await homePage.openPickedCategory("Столи");

    await catalogPage.expectLoaded("Столи");
  });

  test("tiles, models and designers lead to their own pages", async ({
    catalogPage,
    designerProfilePage,
    homePage,
    modelPage,
    page,
  }) => {
    await homePage.open();
    await homePage
      .section("Категорії")
      .getByRole("link", { name: /^Дивани/ })
      .click();
    await catalogPage.expectLoaded("Дивани");

    await page.goBack();
    const model = homePage
      .section("Рекомендовані моделі")
      .getByRole("article")
      .first()
      .getByRole("heading");
    const title = await model.innerText();
    await model.getByRole("link").click();
    await modelPage.expectLoaded(title);

    await page.goBack();
    const designer = homePage
      .section("Популярні дизайнери")
      .getByRole("listitem")
      .first()
      .getByRole("heading");
    const username = (await designer.innerText()).replace("@", "");
    await designer.getByRole("link").click();
    await designerProfilePage.expectLoaded(username);
  });

  test("the clay breathes until the reader stops it", async ({ homePage }) => {
    await homePage.open();
    await homePage.expectMotion(true);

    await homePage.stagePauseButton.click();
    await homePage.expectMotion(false);

    await homePage.stagePauseButton.click();
    await homePage.expectMotion(true);
  });

  test("nothing moves for a reader who prefers that", async ({
    homePage,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await homePage.open();
    await homePage.expectLoaded();

    await expect(homePage.stagePauseButton).toBeHidden();
    await homePage.expectMotion(false, page.locator("body"));
  });

  test("fits a narrow phone in both languages", async ({
    enHomePage,
    homePage,
    page,
  }) => {
    for (const [home, lastSection] of [
      [homePage, "Опублікуйте свою модель"],
      [enHomePage, "Publish your own model"],
    ] as const) {
      await home.open();
      await expect(
        page.getByRole("region", { name: lastSection }),
      ).toBeVisible();
      for (const width of [375, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await home.expectNoSideScroll();
      }
    }
  });
});

test.describe("home page of a member", () => {
  test.skip(!isDemoSessionAvailable(), "Demo user session is unavailable");
  test.use({ storageState: STORAGE_STATE_PATH });

  test("marks their plan and invites them to add a model", async ({
    homePage,
  }) => {
    await homePage.open();

    await homePage.expectCurrentPlan("Pro");
    await expect(
      homePage
        .section("Опублікуйте свою модель")
        .getByRole("link", { name: "Додати модель", exact: true }),
    ).toHaveAttribute("href", "/ua/profile/uploads/new");
  });
});
