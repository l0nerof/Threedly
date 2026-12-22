import { type Locator, type Page, expect } from "@playwright/test";

export class BasePage {
  constructor(readonly page: Page) {}

  /** Nothing goes past the side edge of the page or of a box on it. */
  async expectNoSideScroll(box: Locator = this.page.locator("html")) {
    await expect
      .poll(() => box.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBe(0);
  }

  protected async goto(pathname: string) {
    await this.page.goto(pathname);
  }

  protected async expectPathname(pathname: string) {
    await expect.poll(() => new URL(this.page.url()).pathname).toBe(pathname);
  }
}
