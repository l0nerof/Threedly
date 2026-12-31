import { type Locator, type Page, expect } from "@playwright/test";

export class BasePage {
  constructor(readonly page: Page) {}

  /** Nothing goes past the side edge of the page or of a box on it. */
  async expectNoSideScroll(box: Locator = this.page.locator("html")) {
    await expect
      .poll(() => box.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBe(0);
  }

  /** Whether anything on the page, or in a box on it, moves by CSS. */
  async expectMotion(
    isMoving: boolean,
    box: Locator = this.page.locator("body"),
  ) {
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

  /** Whether what is drawn on a canvas changes by itself. */
  async expectDrawingMotion(isMoving: boolean, canvas: Locator) {
    await expect(canvas).toBeVisible();
    await expect
      .poll(
        async () => {
          const picture = await canvas.screenshot();
          return !picture.equals(await canvas.screenshot());
        },
        // Without a graphics card a picture of a live room takes seconds.
        { timeout: 15_000 },
      )
      .toBe(isMoving);
  }

  protected async goto(pathname: string) {
    await this.page.goto(pathname);
  }

  protected async expectPathname(pathname: string) {
    await expect.poll(() => new URL(this.page.url()).pathname).toBe(pathname);
  }

  /** A line of a list of facts. */
  async expectFact(name: string, value: string) {
    const label = this.page.getByRole("term").filter({ hasText: name });
    await expect(
      this.page
        .locator("dl > div")
        .filter({ has: label })
        .getByRole("definition"),
    ).toHaveText(value);
  }
}
