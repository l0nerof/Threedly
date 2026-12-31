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
    await modelPage.expectFact("Полігони", "19 404");
    await expect(page.getByText("curved-studio-sofa.glb")).toBeVisible();

    await modelPage.breadcrumbs.getByRole("link", { name: "Дивани" }).click();

    await catalogPage.expectLoaded("Дивани");
  });

  test("stands in 3D, turns, changes its look and tells its size", async ({
    modelPage,
    page,
  }) => {
    // Then it stands still by itself, and its pictures can be compared.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await modelPage.open("curved-studio-sofa");
    const home = await modelPage.stagePicture();

    await modelPage.pressViewer("Повернути ліворуч");
    await expect.poll(() => modelPage.stagePicture()).not.toBe(home);
    await modelPage.pressViewer("Початковий вигляд");
    await modelPage.expectStagePicture(home);

    await modelPage.pressViewer("Каркас");
    await expect.poll(() => modelPage.stagePicture()).not.toBe(home);
    await modelPage.pressViewer("Рендер");
    await modelPage.expectStagePicture(home);

    await modelPage.pressViewer("Габарити");
    for (const side of ["253 см", "139 см", "74 см"]) {
      await expect(page.getByText(side, { exact: true })).toBeVisible();
    }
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
    const related = modelPage.related.first().getByRole("heading");
    const title = await related.innerText();

    // A guest's heart is a link too, once the page knows that they are one.
    await related.getByRole("link").click();

    await modelPage.expectLoaded(title);
  });

  test("leads a guest from the download to the login", async ({
    loginPage,
    modelPage,
    page,
  }) => {
    await modelPage.open("curved-studio-sofa");
    await modelPage.expectDownloadNote("Потрібен план Pro або Max.");

    await modelPage.downloadLink("Увійти й завантажити").click();

    await loginPage.expectLoaded();
    expect(new URL(page.url()).searchParams.get("next")).toBe(
      "/catalog/curved-studio-sofa",
    );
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
