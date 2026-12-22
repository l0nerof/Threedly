import { expect, test } from "../fixtures";

test.describe("header navigation", () => {
  test("the categories menu opens a filtered catalog", async ({
    catalogPage,
    headerNav,
    homePage,
  }) => {
    await homePage.open();
    await headerNav.openCategoryGroup("Меблі");
    await catalogPage.expectLoaded();
    await catalogPage.expectActiveCategoryChip("Меблі");
  });

  test("the mobile menu opens a filtered catalog and closes", async ({
    catalogPage,
    headerNav,
    homePage,
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await homePage.open();
    await headerNav.openMobileCategoryGroup("Меблі");
    await expect(headerNav.mobileMenu).toBeHidden();
    await catalogPage.expectLoaded();
    await catalogPage.expectActiveCategoryChip("Меблі");
  });
});
