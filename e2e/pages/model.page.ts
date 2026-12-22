import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class ModelPage extends BasePage {
  readonly breadcrumbs: Locator;
  /** The one for the whole model, not for one of its files. */
  readonly downloadButton: Locator;
  readonly related: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumbs = page.getByRole("navigation", {
      name: "Ви тут",
      exact: true,
    });
    this.downloadButton = page
      .getByRole("region", { name: "Завантаження", exact: true })
      .getByRole("button", { name: /^Завантажити/ });
    this.related = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Схожі моделі" }) })
      .getByRole("article");
  }

  async open(slug: string) {
    return this.page.goto(`/ua/catalog/${slug}`);
  }

  async expectLoaded(title: string) {
    await expect(
      this.page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
  }

  async expectFact(name: string, value: string) {
    const label = this.page.getByRole("term").filter({ hasText: name });
    await expect(
      this.page
        .locator("dl > div")
        .filter({ has: label })
        .getByRole("definition"),
    ).toHaveText(value);
  }
}
