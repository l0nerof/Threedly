import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

/** The site header, on every main page. */
export class HeaderNav extends BasePage {
  readonly bar: Locator;
  /** The latest models that the member has saved. */
  readonly favorites: Locator;
  /** What the member has behind their picture. */
  readonly account: Locator;
  readonly mobileMenu: Locator;

  constructor(page: Page) {
    super(page);
    this.bar = page.getByRole("banner");
    this.favorites = page.getByRole("dialog", {
      name: "Улюблені моделі",
      exact: true,
    });
    this.account = page.getByRole("dialog", {
      name: "Меню акаунта",
      exact: true,
    });
    this.mobileMenu = page.getByRole("dialog", { name: "Меню", exact: true });
  }

  async openLink(name: string) {
    await this.bar.getByRole("link", { name, exact: true }).click();
  }

  /** The header knows who is here. */
  async expectMember() {
    await expect(
      this.bar.getByRole("button", { name: /^(Меню акаунта|Account menu)$/ }),
    ).toBeVisible();
  }

  async openAccount() {
    await this.bar.getByRole("button", { name: "Меню акаунта" }).click();
    await expect(this.account).toBeVisible();
  }

  async signOut() {
    await this.openAccount();
    await this.account.getByRole("button", { name: "Вийти з акаунту" }).click();
  }

  async openFavorites() {
    await this.bar.getByRole("button", { name: /^Улюблені моделі/ }).click();
    await expect(this.favorites).toBeVisible();
  }

  async closeFavorites() {
    await this.page.keyboard.press("Escape");
    await expect(this.favorites).toBeHidden();
  }

  async openCategoryGroup(name: string) {
    await this.openCategoryGroupIn(this.bar, name);
  }

  async openMobileMenu() {
    await this.bar.getByRole("button", { name: "Меню", exact: true }).click();
  }

  async openMobileCategoryGroup(name: string) {
    await this.openMobileMenu();
    await this.openCategoryGroupIn(this.mobileMenu, name);
  }

  private async openCategoryGroupIn(menu: Locator, name: string) {
    await menu.getByRole("button", { name: "Категорії", exact: true }).click();
    await menu.getByRole("link", { name, exact: true }).click();
  }
}
