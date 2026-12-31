import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class ModelPage extends BasePage {
  readonly breadcrumbs: Locator;
  /** The one for the whole model, not for one of its files. */
  readonly downloadButton: Locator;
  readonly related: Locator;
  /** The model itself, once it stands there in 3D. */
  readonly stage: Locator;

  constructor(page: Page) {
    super(page);
    this.stage = page.getByRole("img", { name: /, 3D-модель$/ });
    this.breadcrumbs = page.getByRole("navigation", {
      name: "Ви тут",
      exact: true,
    });
    this.downloadButton = page
      .getByRole("region", { name: "Завантаження", exact: true })
      .getByRole("button", { name: /^Завантажити/ });
    this.related = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Схожі моделі" }) })
      .getByRole("article");
  }

  async open(slug: string) {
    return this.page.goto(`/ua/catalog/${slug}`);
  }

  async expectLoaded(title: string) {
    await expect(
      this.page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
  }

  async pressViewer(name: string) {
    await this.page.getByRole("button", { name, exact: true }).click();
  }

  /** What is on the stage. A model that stands still always looks the same. */
  async stagePicture() {
    await expect(this.stage.locator("canvas")).toBeVisible();
    await this.expectMotion(false, this.stage);
    // The buttons over the stage look different once they were pressed.
    const mask = ["Вигляд моделі", "Керування 3D-моделлю"].map((name) =>
      this.page.getByRole("group", { name, exact: true }),
    );
    return (await this.stage.screenshot({ mask })).toString("base64");
  }

  async expectStagePicture(picture: string) {
    await expect.poll(() => this.stagePicture()).toBe(picture);
  }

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
