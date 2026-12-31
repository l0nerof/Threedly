import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class EnHomePage extends BasePage {
  readonly heroHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole("heading", {
      level: 1,
      name: /3d models/i,
    });
  }

  async open() {
    await this.goto("/en");
  }

  async expectLoaded() {
    await this.expectPathname("/en");
    await expect(this.heroHeading).toBeVisible();
  }
}

export class EnPricingPage extends BasePage {
  readonly heading: Locator;
  private readonly plans: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /working pace/i,
    });
    this.plans = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 2 }) });
  }

  async open() {
    await this.goto("/en/pricing");
  }

  async expectLoaded() {
    await this.expectPathname("/en/pricing");
    await expect(this.heading).toBeVisible();
    await expect(this.plans).toHaveCount(3);
  }
}

export class EnLoginPage extends BasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: "Welcome back",
      exact: true,
    });
    this.emailInput = page.getByLabel("Email", { exact: true });
    this.passwordInput = page.getByLabel("Password", { exact: true });
    this.submitButton = page.getByRole("button", { name: /log in/i });
  }

  async open() {
    await this.goto("/en/login");
  }

  async expectLoaded() {
    await this.expectPathname("/en/login");
    await expect(this.heading).toBeVisible();
    await expect(this.submitButton).toBeVisible();
  }

  async fillAndSubmit(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
