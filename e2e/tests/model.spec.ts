import { expect, test } from "../fixtures";

test.describe("model page", () => {
  test("shows a model with its file and leads to its category", async ({
    catalogPage,
    modelPage,
    page,
  }) => {
    await modelPage.open("curved-studio-sofa");
    await modelPage.expectLoaded("Curved Studio Sofa");
    await expect(page).toHaveTitle(/^Curved Studio Sofa/);
    await modelPage.expectFact("Формат", "GLB");
    await modelPage.expectFact("Полігони", "84 000");
    await expect(page.getByText("curved-studio-sofa.glb")).toBeVisible();

    await modelPage.breadcrumbs.getByRole("link", { name: "Дивани" }).click();

    await catalogPage.expectLoaded("Дивани");
  });

  test("on a phone fits the screen and leads to its designer and back", async ({
    designerProfilePage,
    modelPage,
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await modelPage.open("curved-studio-sofa");
    await modelPage.expectLoaded("Curved Studio Sofa");
    await modelPage.expectNoSideScroll();

    await page.getByRole("link", { name: "@demo_studio" }).click();
    await designerProfilePage.expectLoaded("demo_studio");

    await page.getByRole("link", { name: "Назад", exact: true }).click();
    await modelPage.expectLoaded("Curved Studio Sofa");
  });

  test("leads on to a related model", async ({ modelPage }) => {
    await modelPage.open("curved-studio-sofa");
    await expect(modelPage.related).toHaveCount(4);
    const related = modelPage.related.first();
    const title = await related.getByRole("heading").innerText();

    await related.getByRole("link").first().click();

    await modelPage.expectLoaded(title);
  });

  test("asks a guest to sign in instead of downloading", async ({
    modelPage,
    page,
  }) => {
    await modelPage.open("curved-studio-sofa");

    await modelPage.downloadButton.click();

    await expect(
      page.getByText("Увійдіть в акаунт, щоб завантажувати моделі."),
    ).toBeVisible();
    await expect(modelPage.downloadButton).toBeEnabled();
  });

  test("answers 404 for a missing model and leads to the catalog", async ({
    catalogPage,
    modelPage,
    page,
  }) => {
    const response = await modelPage.open("no-such-model");
    expect(response?.status()).toBe(404);
    await modelPage.expectLoaded("Такої моделі немає");

    await page.getByRole("link", { name: "До каталогу" }).click();

    await catalogPage.expectLoaded();
  });
});
