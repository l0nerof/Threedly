import { expect, test } from "../fixtures";

test.describe("designers", () => {
  test("on a phone the list narrows to a group and then to a plan", async ({
    designersPage,
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await designersPage.open();
    await designersPage.expectLoaded();
    await designersPage.expectNoSideScroll();

    await designersPage.openGroup("Меблі");
    await expect(page).toHaveURL(/\/ua\/designers\?groups=furniture$/);
    await designersPage.expectCurrentGroup("Меблі");

    await designersPage.filterBy("Max");
    await expect(page).toHaveURL(/\?groups=furniture&levels=max$/);
    await designersPage.expectEveryCardToHave("Max");

    await designersPage.resetFilters();
    await expect(page).toHaveURL(/\?groups=furniture$/);
    await expect(designersPage.appliedFilters).toBeHidden();
  });

  test("a designer found by name has a page that leads back to the list", async ({
    designerProfilePage,
    designersPage,
    page,
  }) => {
    await designersPage.open();
    await designersPage.expectLoaded();
    await designersPage.searchInput.fill("kovalchuk");
    await expect(designersPage.cards).toHaveCount(1);

    await designersPage.cards.getByRole("heading").getByRole("link").click();
    await designerProfilePage.expectLoaded("oksana_kovalchuk");
    await designerProfilePage.expectModelsInOneRow(4);

    await page
      .getByRole("link", { name: "Усі дизайнери", exact: true })
      .click();
    await designersPage.expectLoaded();
  });

  test("paging shows every designer once, each page from its top", async ({
    designersPage,
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await designersPage.open();
    await designersPage.expectLoaded();

    const names = await designersPage.readAllPages();

    expect(names.length).toBeGreaterThan(12);
    expect(
      names.filter((name, index) => names.indexOf(name) !== index),
    ).toEqual([]);
    await designersPage.expectListFromItsTop();
  });
});

test.describe("designer's page", () => {
  test("on a phone fits the screen and leads to the designer's models", async ({
    designerProfilePage,
    modelPage,
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await designerProfilePage.open("demo_studio");
    await designerProfilePage.expectLoaded("demo_studio");
    await designerProfilePage.expectNoSideScroll();

    const model = designerProfilePage.models.first().getByRole("heading");
    const title = await model.innerText();
    await model.getByRole("link").click();

    await modelPage.expectLoaded(title);
  });

  test("answers 404 for an unknown designer and leads to the others", async ({
    designerProfilePage,
    designersPage,
    page,
  }) => {
    const response = await designerProfilePage.open("no-such-designer");
    expect(response?.status()).toBe(404);
    await designerProfilePage.expectMissing();

    await page
      .getByRole("link", { name: "Усі дизайнери", exact: true })
      .click();

    await designersPage.expectLoaded();
  });
});
