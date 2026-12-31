import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

type ListPageNames = {
  pathname: string;
  search: string;
  results: string;
};

/** A list with a search, group chips, filters and pages: the catalog or the designers. */
export class ListPage extends BasePage {
  readonly searchInput: Locator;
  readonly appliedFilters: Locator;
  /** What the list is of: models or designers. */
  readonly cards: Locator;
  private readonly pathname: string;
  private readonly groups: Locator;
  private readonly results: Locator;

  constructor(page: Page, { pathname, search, results }: ListPageNames) {
    super(page);
    this.pathname = pathname;
    this.searchInput = page.getByRole("searchbox", {
      name: search,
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
    this.results = page.getByRole("region", { name: results, exact: true });
    this.cards = this.results.getByRole("article");
  }

  async open(query = "") {
    await this.goto(`${this.pathname}${query}`);
  }

  async expectLoaded(title: string) {
    await this.expectPathname(this.pathname);
    await expect(
      this.page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
    await expect(this.searchInput).toBeVisible();
    await this.expectCardsReady();
  }

  /** How many there are in all, beside the title. */
  async expectCount(count: string) {
    const header = this.page
      .locator("header")
      .filter({ has: this.page.getByRole("heading", { level: 1 }) });
    await expect(header.getByText(count, { exact: true })).toBeVisible();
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

  async expectEveryCardToHave(...labels: string[]) {
    await this.expectCardsReady();
    const matching = labels.reduce(
      (cards, hasText) => cards.filter({ hasText }),
      this.cards,
    );
    await expect(matching).not.toHaveCount(0);
    await expect(matching).toHaveCount(await this.cards.count());
  }

  /** The names on all the pages, from the first to the last. */
  async readAllPages() {
    const next = this.results.getByRole("link", {
      name: "Наступна сторінка",
      exact: true,
    });
    const names: string[] = [];
    for (let page = 1; ; page += 1) {
      await this.expectCurrentPage(page);
      names.push(...(await this.cards.getByRole("heading").allInnerTexts()));
      if ((await next.getAttribute("aria-disabled")) === "true") return names;
      await next.click();
    }
  }

  async openPage(number: number) {
    await this.pageLink(number).click();
    await this.expectCurrentPage(number);
  }

  /** The first cards stand right under the header, where `scroll-pt-20` ends. */
  async expectListFromItsTop() {
    await expect
      .poll(async () => (await this.results.boundingBox())?.y)
      .toBeCloseTo(80, 0);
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

  private async expectCardsReady() {
    await expect(this.results).toHaveAttribute("aria-busy", "false");
  }
}
