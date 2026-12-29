import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class PricingPage extends BasePage {
  readonly heading: Locator;
  /** Stops the metronomes. */
  readonly pauseButton: Locator;
  private readonly plans: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /оберіть/i,
    });
    this.pauseButton = page.getByRole("button", {
      name: "Анімація з глини",
      exact: true,
    });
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

  async openAnswer(question: string) {
    await this.page
      .getByRole("region", { name: "Часті запитання", exact: true })
      .getByRole("button", { name: question, exact: true })
      .click();
  }
}
