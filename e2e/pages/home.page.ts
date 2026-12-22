import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly pricingLink: Locator;
  /** Stops the clay behind the turntable and the figure on it. */
  readonly stagePauseButton: Locator;
  private readonly hero: Locator;

  constructor(page: Page) {
    super(page);
    this.hero = page.getByRole("region", { name: /3D-моделей/ });
    this.heroHeading = this.hero.getByRole("heading", { level: 1 });
    this.stagePauseButton = this.hero.getByRole("button", {
      name: "Анімація з глини",
      exact: true,
    });
    this.pricingLink = page.getByRole("link", { name: /^ціни$/i }).first();
  }

  async open() {
    await this.goto("/");
  }

  async expectLoaded() {
    await this.expectPathname("/ua");
    await expect(this.heroHeading).toBeVisible();
  }

  async openPricing() {
    await this.pricingLink.click();
  }

  /** A part of the page below the first screen, by its title. */
  section(title: string) {
    return this.page.getByRole("region", { name: title, exact: true });
  }

  async searchFor(text: string) {
    await this.hero
      .getByRole("searchbox", { name: "Пошук у каталозі", exact: true })
      .fill(text);
    await this.hero
      .getByRole("button", { name: "Знайти", exact: true })
      .click();
  }

  /** Puts the category's figure on the turntable. */
  async pickCategory(name: string) {
    const button = this.hero
      .getByRole("group", {
        name: "Категорія на поворотному столі",
        exact: true,
      })
      .getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
  }

  /** Follows the link by the figure to the models of its category. */
  async openPickedCategory(name: string) {
    await this.hero
      .getByRole("link", { name: `${name} в каталозі`, exact: true })
      .click();
  }

  /** Whether anything in the box, or on the whole page, moves by CSS. */
  async expectMotion(isMoving: boolean, box: Locator = this.hero) {
    await expect
      .poll(() =>
        box.evaluate((element) =>
          element
            .getAnimations({ subtree: true })
            .some(({ playState }) => playState === "running"),
        ),
      )
      .toBe(isMoving);
  }

  async expectCurrentPlan(name: string) {
    const plans = this.section("Плани й ліміти");
    const current = plans.getByRole("listitem").filter({ hasText: "Ваш план" });
    await expect(current).toHaveCount(1);
    await expect(current.getByRole("heading")).toHaveText(name);
  }
}
