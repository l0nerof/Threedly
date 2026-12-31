import { type Locator, type Page, expect } from "@playwright/test";
import ua from "../../messages/ua.json";
import { publicationFixture } from "../fixtures/model-publication";
import { BasePage } from "./base.page";

/** The editor's steps, by their names on the bar. */
type EditorStep = "Файл" | "Деталі" | "Обкладинка" | "Публікація";
type PickedFile = { name: string; mimeType: string; buffer: Buffer };

export class PublicationPage extends BasePage {
  readonly steps: Locator;
  readonly titleUa: Locator;
  readonly titleEn: Locator;
  readonly descriptionUa: Locator;
  readonly descriptionEn: Locator;
  readonly category: Locator;
  readonly readiness: Locator;
  readonly saveState: Locator;
  readonly saveButton: Locator;
  readonly publishButton: Locator;
  readonly previewButton: Locator;
  readonly preview: Locator;
  readonly sourceInput: Locator;
  readonly coverInput: Locator;
  /** The model of the draft, once it stands there in 3D. */
  readonly stage: Locator;

  constructor(page: Page) {
    super(page);
    this.steps = page.getByRole("navigation", {
      name: "Кроки публікації",
      exact: true,
    });
    this.titleUa = page.getByLabel("Назва українською", { exact: true });
    this.titleEn = page.getByLabel("Назва англійською", { exact: true });
    this.descriptionUa = page.getByLabel("Опис українською", { exact: true });
    this.descriptionEn = page.getByLabel("Опис англійською", { exact: true });
    this.category = page.getByRole("combobox", {
      name: "Категорія",
      exact: true,
    });
    this.readiness = page.getByRole("region", {
      name: "Готовність",
      exact: true,
    });
    this.saveState = page
      .getByRole("region", { name: "Чернетка", exact: true })
      .getByRole("status");
    this.saveButton = page.getByRole("button", {
      name: "Зберегти чернетку",
      exact: true,
    });
    this.publishButton = page.getByRole("button", {
      name: "Опублікувати",
      exact: true,
    });
    this.previewButton = page.getByRole("button", {
      name: "Переглянути сторінку",
    });
    this.preview = page.getByRole("dialog", {
      name: "Попередній перегляд публікації",
    });
    this.sourceInput = page.locator(
      'input[type="file"][aria-label="Обрати файл"]',
    );
    this.coverInput = page.locator(
      'input[type="file"][aria-label="Обрати зображення"]',
    );
    this.stage = page
      .getByRole("img", { name: /, 3D-модель$/ })
      .locator("canvas");
  }

  async open() {
    await this.goto("/ua/profile/uploads/new");
    await this.expectStep("Файл");
  }

  async openStep(name: EditorStep) {
    await this.stepButton(name).click();
    await this.expectStep(name);
  }

  async expectStep(name: EditorStep) {
    await expect(this.stepButton(name)).toHaveAttribute("aria-current", "step");
    await expect(
      this.page.getByRole("heading", {
        level: 2,
        // The file's step is about the model's file.
        name: name === "Файл" ? "Файл моделі" : name,
        exact: true,
      }),
    ).toBeVisible();
  }

  private stepButton(name: EditorStep) {
    return this.steps.getByRole("button", {
      name: new RegExp(`^${name}(, готово)?$`),
    });
  }

  async changeTitle(title: string) {
    await this.openStep("Деталі");
    await this.titleUa.fill(title);
  }

  async fillContent() {
    await this.changeTitle(publicationFixture.titleUa);
    await this.titleEn.fill(publicationFixture.titleEn);
    await this.descriptionUa.fill(publicationFixture.descriptionUa);
    await this.page.getByRole("tab", { name: "English", exact: true }).click();
    await this.descriptionEn.fill(publicationFixture.descriptionEn);
    await this.page
      .getByRole("tab", { name: "Українська", exact: true })
      .click();
  }

  async chooseCategory(name: string) {
    await this.openStep("Деталі");
    await this.category.click();
    await this.page.getByRole("option", { name, exact: true }).click();
  }

  async chooseSource(file: PickedFile) {
    await this.openStep("Файл");
    await this.pickFile(/^(Обрати|Замінити) файл$/, file);
  }

  async chooseCover(file: PickedFile) {
    await this.openStep("Обкладинка");
    await this.pickFile(/^(Обрати|Інше) зображення$/, file);
  }

  /** Takes the cover from the model, and gives how much of it the model fills. */
  async takeCover() {
    await expect(this.stage).toBeVisible();
    await this.page
      .getByRole("button", { name: "Зробити обкладинку", exact: true })
      .click();
    const cover = this.page.getByRole("img", { name: "Обкладинка моделі" });
    await expect(cover).toBeVisible();
    return cover.evaluate(async (picture: HTMLImageElement) => {
      await picture.decode();
      const canvas = new OffscreenCanvas(100, 100);
      const context = canvas.getContext("2d")!;
      context.drawImage(picture, 0, 0, 100, 100);
      const { data } = context.getImageData(0, 0, 100, 100);
      const isSolid = (_: number, at: number) => at % 4 === 3 && data[at] > 250;
      return data.filter(isSolid).length / 10_000;
    });
  }

  private async pickFile(button: RegExp, file: PickedFile) {
    const chooser = this.page.waitForEvent("filechooser");
    await this.page.getByRole("button", { name: button }).click();
    await (await chooser).setFiles(file);
  }

  async chooseFiles() {
    await this.chooseSource(publicationFixture.source);
    await this.chooseCover(publicationFixture.cover);
    // The live card shows it at every step.
    await expect(
      this.page.getByRole("img", {
        name: publicationFixture.titleUa,
        exact: true,
      }),
    ).toBeVisible();
  }

  /** The file of a step, and whether it is only on this screen so far. */
  async expectFile(
    step: "Файл" | "Обкладинка",
    name: string,
    isUnsaved: boolean,
  ) {
    await this.openStep(step);
    await expect(this.page.getByText(name, { exact: true })).toBeVisible();
    await expect(
      this.page.getByText(/ · ще не збережено$/).filter({ visible: true }),
    ).toHaveCount(isUnsaved ? 1 : 0);
  }

  /** The whole save is over, not only its first request. */
  async expectSaved() {
    await expect(this.page.locator('form[aria-busy="false"]')).toBeVisible({
      timeout: 30_000,
    });
    await expect(this.saveButton).toBeDisabled();
    await expect(this.saveState).toHaveText(
      /^(Чернетку збережено|Усі зміни збережено)$/,
    );
  }

  async save() {
    await this.saveButton.click();
    await this.expectSaved();
    await this.page.waitForURL(/\/ua\/profile\/uploads\/[\da-f-]{36}$/, {
      waitUntil: "commit",
    });
    return new URL(this.page.url()).pathname;
  }

  async closePreview() {
    await this.preview
      .getByRole("button", { name: "Повернутися до редагування" })
      .press("Escape");
    await expect(this.preview).toBeHidden();
    await expect(this.previewButton).toBeFocused();
  }

  async returnToEditor() {
    await this.preview
      .getByRole("button", { name: "Повернутися до редагування", exact: true })
      .click();
    await expect(this.preview).toBeHidden();
    await expect(this.previewButton).toBeFocused();
  }

  async expectReadiness(completed: number) {
    const progress = this.readiness.getByRole("progressbar", {
      name: "Готовність",
      exact: true,
    });
    await expect(progress).toHaveAttribute("value", String(completed));
    await expect(progress).toHaveAttribute("max", "5");
    await expect(this.readiness.getByRole("status")).toHaveText(
      `Готово ${completed} з 5`,
    );
    await expect(this.readiness.getByRole("listitem")).toHaveCount(5);
    await expect(
      this.readiness.getByRole("button", { name: /, готово$/ }),
    ).toHaveCount(completed);
  }

  /** The text keeps away from every edge of its field. */
  async expectTextPadding() {
    for (const field of [this.titleUa, this.descriptionUa]) {
      await expect(field).toBeVisible();
      const room = await field.evaluate((element) => {
        const style = getComputedStyle(element);
        const px = (value: string) => Number.parseFloat(value);
        // A single line stands in the middle of its field, whatever the padding.
        const above =
          element instanceof HTMLInputElement
            ? (element.offsetHeight - px(style.lineHeight)) / 2
            : px(style.paddingTop);
        return Math.min(px(style.paddingLeft), px(style.paddingRight), above);
      });
      expect(room).toBeGreaterThanOrEqual(12);
    }
  }

  async expectPreviewReturnOnLeft() {
    await expect(this.preview).toBeInViewport({ ratio: 1 });
    const back = this.preview.getByRole("button", {
      name: "Повернутися до редагування",
      exact: true,
    });
    const heading = this.preview.getByRole("heading", {
      name: "Попередній перегляд публікації",
      exact: true,
    });
    await expect(back).toBeVisible();
    await expect(heading).toBeVisible();
    const [backBox, headingBox] = await Promise.all([
      back.boundingBox(),
      heading.boundingBox(),
    ]);
    const viewport = this.page.viewportSize();
    if (!backBox || !headingBox || !viewport)
      throw new Error("Preview header geometry is unavailable");
    expect(backBox.x + backBox.width / 2).toBeLessThan(viewport.width / 2);
    expect(backBox.x).toBeLessThanOrEqual(headingBox.x + 1);
    expect(backBox.y).toBeLessThanOrEqual(headingBox.y + 1);
  }

  draftRow(path: string) {
    return this.page.getByRole("article").filter({
      has: this.page.locator(`a[href="${path}"]`),
    });
  }

  async expectPublishedSuccess() {
    await expect(
      this.page.getByRole("heading", {
        level: 1,
        name: "Модель опублікована",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      this.page.getByRole("link", { name: "Мої моделі", exact: true }).last(),
    ).toHaveAttribute("href", "/ua/profile/uploads");
    await expect(
      this.page.getByRole("link", { name: "Додати ще одну", exact: true }),
    ).toHaveAttribute("href", "/ua/profile/uploads/new");
    await expect(
      this.page.getByText(ua.Profile.uploads.editor.manualSave, {
        exact: true,
      }),
    ).toHaveCount(0);
    await expect(
      this.page.getByText(ua.Profile.uploads.editor.savedState, {
        exact: true,
      }),
    ).toHaveCount(0);
    await expect(this.saveButton).toHaveCount(0);
    await expect(this.publishButton).toHaveCount(0);
    await expect(this.readiness).toHaveCount(0);
    await expect(
      this.page.getByRole("button", {
        name: "Прибрати зайві файли",
        exact: true,
      }),
    ).toHaveCount(0, { timeout: 20_000 });
  }

  async deleteDraft(path: string) {
    await this.page.goto(path);
    await this.page
      .getByRole("button", { name: "Видалити чернетку", exact: true })
      .click();
    const dialog = this.page.getByRole("alertdialog", {
      name: "Видалити цю чернетку?",
    });
    await dialog.getByRole("button", { name: "Видалити", exact: true }).click();
    await expect(this.page).toHaveURL(/\/ua\/profile\/uploads$/);
    await expect(
      this.page.getByRole("heading", {
        level: 1,
        name: "Мої моделі",
        exact: true,
      }),
    ).toBeVisible();
    await expect(this.page.locator(`a[href="${path}"]`)).toHaveCount(0);
  }

  async deletePublishedModel() {
    await this.page.goto("/ua/profile/uploads");
    const model = this.page.getByRole("article", {
      name: publicationFixture.titleUa,
      exact: true,
    });
    await model.getByRole("button", { name: "Видалити", exact: true }).click();
    await this.page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Видалити назавжди", exact: true })
      .click();
    await expect(this.page.getByRole("alertdialog")).toBeHidden();
    await this.page.reload();
    await expect(model).toHaveCount(0);
  }
}
