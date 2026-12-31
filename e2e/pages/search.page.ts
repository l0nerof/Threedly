import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

/** The search of the whole site, in the header of every main page. */
export class SiteSearch extends BasePage {
  readonly dialog: Locator;
  private readonly trigger: Locator;
  private readonly input: Locator;

  constructor(page: Page) {
    super(page);
    const name = "Пошук моделей, категорій і дизайнерів";
    this.trigger = page
      .getByRole("banner")
      .getByRole("button", { name, exact: true });
    this.dialog = page.getByRole("dialog", { name, exact: true });
    this.input = this.dialog.getByRole("combobox", { name, exact: true });
  }

  async open() {
    await this.trigger.click();
    await expect(this.input).toBeFocused();
  }

  async openWithKeys(keys: string) {
    await this.page.keyboard.press(keys);
    await expect(this.input).toBeFocused();
  }

  async searchFor(text: string) {
    await this.input.fill(text);
  }

  option(name: string) {
    return this.dialog.getByRole("option", { name, exact: true });
  }
}
