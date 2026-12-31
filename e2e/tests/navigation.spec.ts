import { expect, test } from "../fixtures";

test.describe("header navigation", () => {
  test("the categories menu opens a filtered catalog", async ({
    catalogPage,
    headerNav,
    homePage,
  }) => {
    await homePage.open();
    await headerNav.openCategoryGroup("Меблі");
    await catalogPage.expectLoaded("Меблі");
    await catalogPage.expectCurrentGroup("Меблі");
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
    await catalogPage.expectLoaded("Меблі");
    await catalogPage.expectCurrentGroup("Меблі");
  });

  test("a page opens at its top and Back returns to the old place, both without a glide", async ({
    catalogPage,
    headerNav,
    page,
    pricingPage,
  }) => {
    await catalogPage.open();
    await catalogPage.expectLoaded();
    const seen = await page.evaluateHandle(async () => {
      const positions: number[] = [];
      window.scrollTo({ top: 600, behavior: "instant" });
      await new Promise((resolve) => {
        window.addEventListener("scrollend", resolve, { once: true });
      });
      window.addEventListener("scroll", () => positions.push(window.scrollY));
      return positions;
    });
    const scrollY = () => page.evaluate(() => window.scrollY);
    const takePositions = () =>
      seen.evaluate((positions) => positions.splice(0));

    await headerNav.openLink("Ціни");
    await pricingPage.expectLoaded();
    await expect.poll(scrollY).toBe(0);
    expect(await takePositions()).toEqual([0]);

    await page.goBack();
    await catalogPage.expectLoaded();
    await expect.poll(scrollY).toBe(600);
    expect(await takePositions()).toEqual([600]);
  });
});
