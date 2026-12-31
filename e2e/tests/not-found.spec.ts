import { expect, test } from "../fixtures";

test.describe("not-found page", () => {
  test("answers 404 to guests in both languages instead of asking to sign in", async ({
    request,
  }) => {
    for (const address of ["/ua/no-such-page", "/en/no/such/page"]) {
      const response = await request.get(address);
      expect(response.status()).toBe(404);
      expect(new URL(response.url()).pathname).toBe(address);
    }
  });

  test("renders for an unknown ua route", async ({ notFoundPage }) => {
    await notFoundPage.open("/ua/this-route-does-not-exist");
    await notFoundPage.expectLoaded();
  });

  test("renders for a deeply nested unknown route", async ({
    notFoundPage,
  }) => {
    await notFoundPage.open("/ua/some/deeply/nested/path");
    await notFoundPage.expectLoaded();
  });

  test("home link is present and points to root", async ({ notFoundPage }) => {
    await notFoundPage.open("/ua/this-route-does-not-exist");
    const homeLink = notFoundPage.page.getByRole("link", {
      name: /повернутися|back.to.home/i,
    });
    await expect(homeLink).toBeVisible();
    const href = await homeLink.getAttribute("href");
    expect(href).toMatch(/^\//);
  });
});
