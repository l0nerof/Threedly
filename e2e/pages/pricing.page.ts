import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class PricingPage extends BasePage {
  readonly heading: Locator;
  /** Stops the cubes that stand for the downloads, and starts them again. */
  readonly motionButton: Locator;
  private readonly plans: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /оберіть/i,
    });
    this.motionButton = page.getByRole("button", { name: / рух фонів$/ });
    this.plans = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 2 }) });
  }

  async open() {
    await this.goto("/ua/pricing");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/pricing");
    await expect(this.heading).toBeVisible();
    await expect(this.plans).toHaveCount(3);
  }

  async expectCubesMotion(isMoving: boolean) {
    await this.expectDrawingMotion(
      isMoving,
      this.page.getByRole("main").locator("canvas").first(),
    );
  }

  async openAnswer(question: string) {
    await this.page
      .getByRole("region", { name: "Часті запитання", exact: true })
      .getByRole("button", { name: question, exact: true })
      .click();
  }
}
