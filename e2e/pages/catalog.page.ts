import type { Page } from "@playwright/test";
import { ListPage } from "./list.page";

export class CatalogPage extends ListPage {
  constructor(page: Page) {
    super(page, {
      pathname: "/ua/catalog",
      search: "Пошук у каталозі",
      results: "Моделі каталогу",
    });
  }

  /** A single group or category in the address gives the page its title. */
  async expectLoaded(title = "Каталог") {
    await super.expectLoaded(title);
  }
}
