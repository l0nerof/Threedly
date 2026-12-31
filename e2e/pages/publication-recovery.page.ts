import { type Locator, type Page, expect } from "@playwright/test";
import { publicationFixture } from "../fixtures/model-publication";
import { PublicationPage } from "./publication.page";

export class PublicationRecoveryPage extends PublicationPage {
  readonly backLink: Locator;

  constructor(page: Page) {
    super(page);
    this.backLink = page.getByRole("link", { name: "Мої моделі", exact: true });
  }

  async startDraft(withFiles = false, complete = false) {
    await this.open();
    await this.fillContent();
    if (complete) await this.chooseCategory("Стільці");
    if (withFiles) await this.chooseFiles();
    await this.saveConfirmedDraft();
    await expect(this.page).toHaveURL(/\/ua\/profile\/uploads\/[\da-f-]{36}$/);
    return new URL(this.page.url()).pathname;
  }

  async expectFailure(message: string) {
    await expect(
      this.page.getByRole("alert").filter({ hasText: message }),
    ).toBeVisible();
    await expect(this.page.locator('form[aria-busy="false"]')).toBeVisible();
  }

  async saveConfirmedDraft() {
    await this.saveButton.click();
    await this.expectSaved();
  }

  async openSavedVersionConfirmation() {
    await this.page
      .getByRole("button", {
        name: "Відкрити збережену версію",
        exact: true,
      })
      .click();
    return this.page.getByRole("alertdialog", {
      name: "Відкрити збережену версію?",
    });
  }

  async backConfirmation() {
    await this.backLink.click();
    return this.leaveDialog;
  }

  get leaveDialog() {
    return this.page.getByRole("alertdialog", {
      name: "Вийти без збереження?",
    });
  }

  async stayInEditor() {
    await expect(this.leaveDialog).toBeVisible();
    await this.leaveDialog
      .getByRole("button", { name: "Залишитися", exact: true })
      .click();
    await expect(this.leaveDialog).toBeHidden();
  }

  async discardAndLeave() {
    await expect(this.leaveDialog).toBeVisible();
    await this.leaveDialog
      .getByRole("button", { name: "Вийти без збереження", exact: true })
      .click();
    await expect(this.leaveDialog).toBeHidden();
  }

  async openDraftFromList(path: string) {
    await this.backLink.click();
    await expect(this.page).toHaveURL(/\/ua\/profile\/uploads$/);
    await this.page.locator(`a[href="${path}"]`).click();
    await expect(this.page).toHaveURL(new RegExp(`${path}$`));
    await expect(this.titleUa).toBeEnabled();
  }

  async expectSavedTitle() {
    await expect(this.titleUa).toHaveValue(publicationFixture.titleUa);
  }
}
