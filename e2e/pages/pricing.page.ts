import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class PricingPage extends BasePage {
  readonly heading: Locator;
  readonly pricingCards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /оберіть/i,
    });
    this.pricingCards = page.locator('[data-slot="card"]');
  }

  async open() {
    await this.goto("/ua/pricing");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/pricing");
    await expect(this.heading).toBeVisible();
    await expect(this.pricingCards).toHaveCount(3);
  }

  async expectPricingCardsShown() {
    for (const card of await this.pricingCards.all()) {
      await card.scrollIntoViewIfNeeded();
      // The entry animation fades the card's wrapper, and Playwright counts a
      // transparent element as visible.
      await expect(card.locator("..")).toHaveCSS("opacity", "1");
    }
  }

  async expectFaqVisible() {
    await expect(this.page.locator('[data-slot="accordion"]')).toBeVisible();
  }
}
