import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

/** A model in a dialog over the list. What it shows is read by `ModelPage`. */
export class QuickView extends BasePage {
  readonly pageLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageLink = page
      .getByRole("dialog")
      .getByRole("link", { name: "Відкрити сторінку", exact: true });
  }

  /** The button on the model's card. */
  opener(title: string) {
    return this.page.getByRole("button", {
      name: `Прев’ю: ${title}`,
      exact: true,
    });
  }

  async open(title: string) {
    await this.opener(title).click();
    await this.expectOpen(title);
  }

  async expectOpen(title: string) {
    await expect(
      this.page.getByRole("dialog", { name: title, exact: true }),
    ).toBeVisible();
  }

  async expectClosed() {
    await expect(this.page.getByRole("dialog")).toHaveCount(0);
  }
}
