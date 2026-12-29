import { expect, test } from "../fixtures";

test.describe("pricing page", () => {
  test("names the plans and answers the questions", async ({
    page,
    pricingPage,
  }) => {
    await pricingPage.open();
    await pricingPage.expectLoaded();
    await expect(page).toHaveTitle(/^Ціни Threedly/);

    await pricingPage.openAnswer("Чи можна змінити план?");
    await expect(
      page.getByText("Ви можете змінити план у будь-який момент"),
    ).toBeVisible();
  });

  test("the metronomes beat until the reader stops them", async ({
    pricingPage,
  }) => {
    await pricingPage.open();
    await pricingPage.expectMotion(true);

    await pricingPage.pauseButton.click();
    await pricingPage.expectMotion(false);

    await pricingPage.pauseButton.click();
    await pricingPage.expectMotion(true);
  });

  test("nothing moves for a reader who prefers that", async ({
    page,
    pricingPage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await pricingPage.open();
    await pricingPage.expectLoaded();

    await expect(pricingPage.pauseButton).toBeHidden();
    await pricingPage.expectMotion(false);
  });

  test("fits a narrow phone in both languages", async ({
    enPricingPage,
    page,
    pricingPage,
  }) => {
    for (const pricing of [pricingPage, enPricingPage]) {
      await pricing.open();
      await pricing.expectLoaded();
      for (const width of [375, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await pricing.expectNoSideScroll();
      }
    }
  });
});
