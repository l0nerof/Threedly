import { type Locator, type Page, expect } from "@playwright/test";
import { ListPage } from "./list.page";

export class CatalogPage extends ListPage {
  /** The filters beside the list, where the screen has room for them. */
  private readonly panel: Locator;

  constructor(page: Page) {
    super(page, {
      pathname: "/ua/catalog",
      search: "Пошук у каталозі",
      results: "Моделі каталогу",
    });
    this.panel = page.getByRole("complementary", {
      name: "Фільтри",
      exact: true,
    });
  }

  /** Puts a tick in the panel, or takes it off. */
  async tick(name: string) {
    await this.tickBox(name).click();
  }

  async expectTicked(name: string, state: boolean | "mixed" = true) {
    await expect(this.tickBox(name)).toHaveAttribute(
      "aria-checked",
      String(state),
    );
  }

  private tickBox(name: string) {
    return this.panel.getByRole("checkbox", { name, exact: true });
  }

  /** A model that the member has not saved yet. */
  async findUnsaved() {
    const heart = this.page.getByRole("button", {
      name: "Додати в улюблені",
      exact: true,
      disabled: false,
    });
    return this.cards
      .filter({ has: heart })
      .first()
      .getByRole("heading")
      .innerText();
  }

  heartOf(title: string): Locator {
    return this.cards
      .filter({ has: this.page.getByRole("heading", { name: title }) })
      .locator("[aria-pressed]");
  }

  /** With the mouse on it a card shows its model in 3D, and only then. */
  async expectLiveCover(index: number) {
    const card = this.cards.nth(index);
    const live = this.page.locator("[data-live] canvas");
    await card.hover();
    await expect(card.locator("[data-live] canvas")).toBeVisible();
    await expect(live).toHaveCount(1);
  }

  async expectNoLiveCover() {
    await expect(this.page.locator("[data-live]")).toHaveCount(0);
  }

  /** A single group or category in the address gives the page its title. */
  async expectLoaded(title = "Каталог") {
    await super.expectLoaded(title);
  }
}
