import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly pricingLink: Locator;
  /** Stops the camera that goes round the room, and starts it again. */
  readonly motionButton: Locator;
  private readonly hero: Locator;

  constructor(page: Page) {
    super(page);
    this.hero = page.getByRole("region", { name: /3D-моделей/ });
    this.heroHeading = this.hero.getByRole("heading", { level: 1 });
    this.motionButton = this.hero.getByRole("button", {
      name: / рух фонів$/,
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

  /** Selects a model that stands in the room of the first screen. */
  async pickModel(name: string) {
    const button = this.hero
      .getByRole("list", { name: "Моделі в цій сцені", exact: true })
      .getByRole("button", { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
  }

  /** Follows the tag that hangs over the model. */
  async openPickedModel() {
    await this.hero
      .getByRole("link", { name: "Відкрити модель", exact: true })
      .click();
  }

  async expectRoomMotion(isMoving: boolean) {
    await this.expectDrawingMotion(
      isMoving,
      this.hero.locator("canvas").first(),
    );
  }

  async expectCurrentPlan(name: string) {
    const plans = this.section("Плани й ліміти");
    const current = plans.getByRole("listitem").filter({ hasText: "Ваш план" });
    await expect(current).toHaveCount(1);
    await expect(current.getByRole("heading")).toHaveText(name);
  }
}
