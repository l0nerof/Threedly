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
    await catalogPage.expectEveryCardToHave("Lamp");
    await expect(catalogPage.searchInput).toHaveValue("lamp");
  });

  test("a model picked in the room leads to its own page", async ({
    homePage,
    modelPage,
  }) => {
    await homePage.open();
    await homePage.pickModel("Velvet Tuxedo Sofa");
    await homePage.openPickedModel();

    await modelPage.expectLoaded("Velvet Tuxedo Sofa");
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

  test("the room turns until the reader stops it, on every page", async ({
    homePage,
    page,
    pricingPage,
  }) => {
    await homePage.open();
    await homePage.expectRoomMotion(true);

    await homePage.motionButton.click();
    await homePage.expectRoomMotion(false);

    await page.goto("/ua/pricing");
    await pricingPage.expectCubesMotion(false);
    await pricingPage.motionButton.click();
    await pricingPage.expectCubesMotion(true);
  });

  test("nothing moves for a reader who prefers that", async ({
    homePage,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await homePage.open();
    await homePage.expectLoaded();

    await expect(homePage.motionButton).toBeHidden();
    await homePage.expectMotion(false);
    await homePage.expectRoomMotion(false);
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
