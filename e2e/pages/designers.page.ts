import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";
import { ListPage } from "./list.page";

export class DesignersPage extends ListPage {
  constructor(page: Page) {
    super(page, {
      pathname: "/ua/designers",
      search: "Пошук дизайнерів",
      results: "Список дизайнерів",
    });
  }

  async expectLoaded(title = "Дизайнери") {
    await super.expectLoaded(title);
  }
}

export class DesignerProfilePage extends BasePage {
  readonly models: Locator;

  constructor(page: Page) {
    super(page);
    this.models = page
      .getByRole("region", { name: "Моделі", exact: true })
      .getByRole("article");
  }

  async open(username: string) {
    return this.page.goto(`/ua/designers/${username}`);
  }

  async expectLoaded(username: string) {
    await this.expectPathname(`/ua/designers/${username}`);
    await expect(
      this.page.getByRole("heading", {
        level: 1,
        name: `@${username}`,
        exact: true,
      }),
    ).toBeVisible();
  }

  /** All of the designer's models stand side by side. */
  async expectModelsInOneRow(count: number) {
    await expect(this.models).toHaveCount(count);
    await expect
      .poll(() =>
        this.models.evaluateAll(
          (cards) =>
            new Set(cards.map((card) => card.getBoundingClientRect().top)).size,
        ),
      )
      .toBe(1);
  }

  /** What stands in place of a page that nobody has. */
  async expectMissing() {
    await expect(
      this.page.getByRole("heading", {
        level: 1,
        name: "Такого дизайнера немає",
        exact: true,
      }),
    ).toBeVisible();
  }
}
