import { expect, test } from "../fixtures";

test.describe("the search of the whole site", () => {
  test("a Ukrainian word finds a category, and Enter shows all of its models", async ({
    catalogPage,
    page,
    pricingPage,
    siteSearch,
  }) => {
    await pricingPage.open();
    await pricingPage.expectLoaded();
    await siteSearch.openWithKeys("Control+K");
    await siteSearch.searchFor("диван");
    await expect(siteSearch.option("Дивани 14 моделей")).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(siteSearch.dialog).toBeHidden();
    await expect(page).toHaveURL(
      `/ua/catalog?q=${encodeURIComponent("диван")}`,
    );
    await catalogPage.expectLoaded();
    await catalogPage.expectCount("14 моделей");
  });

  test("the arrows choose a model and Enter opens its page", async ({
    page,
    pricingPage,
    siteSearch,
  }) => {
    await pricingPage.open();
    await pricingPage.expectLoaded();
    await siteSearch.openWithKeys("/");
    await siteSearch.searchFor("cloud");
    await expect(siteSearch.option("Усі результати 1 модель")).toBeVisible();

    await page.keyboard.press("ArrowDown");
    await expect(siteSearch.option("Cloud Sofa Дивани Max")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL("/ua/catalog/cloud-sofa");
    await expect(siteSearch.dialog).toBeHidden();
  });

  test("on a phone an empty answer leads on to a category", async ({
    catalogPage,
    homePage,
    page,
    siteSearch,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await homePage.open();
    await siteSearch.open();
    await siteSearch.searchFor("бегемот");
    await expect(
      siteSearch.dialog.getByText("За запитом «бегемот» нічого немає"),
    ).toBeVisible();
    await siteSearch.expectNoSideScroll(siteSearch.dialog);

    await siteSearch.option("Столи 14 моделей").click();
    await expect(siteSearch.dialog).toBeHidden();
    await catalogPage.expectLoaded("Столи");
  });
});
