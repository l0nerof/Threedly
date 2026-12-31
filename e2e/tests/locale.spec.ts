import { expect, test } from "../fixtures";

test("pages name their language, not the locale in the address", async ({
  request,
}) => {
  for (const [locale, language] of [
    ["ua", "uk"],
    ["en", "en"],
  ]) {
    const response = await request.get(`/${locale}/pricing`);
    expect(await response.text()).toContain(`<html lang="${language}"`);
  }
});

test.describe("english locale", () => {
  test("home page renders in english", async ({ enHomePage }) => {
    await enHomePage.open();
    await enHomePage.expectLoaded();
  });

  test("pricing page renders in english", async ({ enPricingPage }) => {
    await enPricingPage.open();
    await enPricingPage.expectLoaded();
  });

  test("login page renders in english", async ({ enLoginPage }) => {
    await enLoginPage.open();
    await enLoginPage.expectLoaded();
  });
});
