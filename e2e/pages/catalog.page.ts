import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class CatalogPage extends BasePage {
  readonly searchInput: Locator;
  readonly appliedFilters: Locator;
  readonly models: Locator;
  private readonly groups: Locator;
  private readonly results: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByRole("searchbox", {
      name: "Пошук у каталозі",
      exact: true,
    });
    this.appliedFilters = page.getByRole("group", {
      name: "Активні фільтри",
      exact: true,
    });
    this.groups = page.getByRole("navigation", {
      name: "Групи категорій",
      exact: true,
    });
    this.results = page.getByRole("region", {
      name: "Моделі каталогу",
      exact: true,
    });
    this.models = this.results.getByRole("article");
  }

  async open(pathname = "/ua/catalog") {
    await this.goto(pathname);
  }

  /** A single group or category in the address gives the page its title. */
  async expectLoaded(title = "Каталог") {
    await this.expectPathname("/ua/catalog");
    await expect(
      this.page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
    await expect(this.searchInput).toBeVisible();
    await this.expectModelsReady();
  }

  async openGroup(name: string) {
    await this.groups.getByRole("link", { name, exact: true }).click();
  }

  async expectCurrentGroup(name: string) {
    await expect(
      this.groups.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("aria-current", "true");
  }

  /** Picks the filters in the drawer and applies them. */
  async filterBy(...names: string[]) {
    await this.page.getByRole("button", { name: /^Фільтри/ }).click();
    const drawer = this.page.getByRole("dialog", {
      name: "Фільтри",
      exact: true,
    });
    for (const name of names) {
      await drawer.getByRole("checkbox", { name, exact: true }).check();
    }
    await drawer.getByRole("button", { name: /^Показати/ }).click();
    await expect(drawer).toBeHidden();
  }

  async removeFilter(name: string) {
    await this.appliedFilters
      .getByRole("button", { name: `Прибрати фільтр ${name}`, exact: true })
      .click();
  }

  async resetFilters() {
    await this.appliedFilters
      .getByRole("button", { name: "Скинути фільтри", exact: true })
      .click();
  }

  async expectEveryModelToHave(...labels: string[]) {
    await this.expectModelsReady();
    const matching = labels.reduce(
      (models, hasText) => models.filter({ hasText }),
      this.models,
    );
    await expect(matching).not.toHaveCount(0);
    await expect(matching).toHaveCount(await this.models.count());
  }

  /** The names of the models on all the pages, from the first to the last. */
  async readAllPages() {
    const next = this.results.getByRole("link", {
      name: "Наступна сторінка",
      exact: true,
    });
    const names: string[] = [];
    for (let page = 1; ; page += 1) {
      await this.expectCurrentPage(page);
      names.push(...(await this.models.getByRole("heading").allInnerTexts()));
      if ((await next.getAttribute("aria-disabled")) === "true") return names;
      await next.click();
    }
  }

  async openPage(number: number) {
    await this.pageLink(number).click();
    await this.expectCurrentPage(number);
  }

  /** The first models stand right under the header, where `scroll-pt-24` ends. */
  async expectListFromItsTop() {
    await expect
      .poll(async () => (await this.results.boundingBox())?.y)
      .toBeCloseTo(96, 0);
  }

  private pageLink(number: number) {
    return this.results.getByRole("link", {
      name: String(number),
      exact: true,
    });
  }

  private async expectCurrentPage(number: number) {
    await expect(this.pageLink(number)).toHaveAttribute("aria-current", "page");
  }

  private async expectModelsReady() {
    await expect(this.results).toHaveAttribute("aria-busy", "false");
  }
}
