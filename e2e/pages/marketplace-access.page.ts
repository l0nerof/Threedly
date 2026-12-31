import { type Page, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import type { AccessModel } from "../fixtures/local-marketplace";
import { publicationFixture } from "../fixtures/model-publication";
import { LoginPage } from "./auth.page";
import { BasePage } from "./base.page";
import { ModelPage } from "./model.page";
import { ProfileOverviewPage } from "./profile.page";

export class MarketplaceAccessPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async login(account: { email: string; password: string }) {
    await this.page.context().clearCookies();
    const login = new LoginPage(this.page);
    await login.open();
    await login.fillAndSubmit(account.email, account.password);
    await expect(this.page).toHaveURL(/\/ua\/?$/);
  }

  async openModel(model: AccessModel) {
    const modelPage = new ModelPage(this.page);
    await modelPage.open(model.slug);
    await modelPage.expectLoaded(model.title_ua);
  }

  async expectDownloadDenied(message: string) {
    const downloads: string[] = [];
    const onDownload = () => downloads.push("unexpected download");
    this.page.on("download", onDownload);
    try {
      const button = new ModelPage(this.page).downloadButton;
      await button.click();
      await expect(this.page.getByText(message, { exact: true })).toBeVisible();
      await expect(button).toBeEnabled();
      expect(downloads).toHaveLength(0);
    } finally {
      this.page.off("download", onDownload);
    }
  }

  async download() {
    const downloaded = this.page.waitForEvent("download");
    const button = new ModelPage(this.page).downloadButton;
    await button.click();
    const file = await downloaded;
    expect(file.suggestedFilename()).toBe(publicationFixture.source.name);
    const path = await file.path();
    if (!path) throw new Error("Downloaded bytes were not retained");
    expect(await readFile(path)).toEqual(publicationFixture.source.buffer);
    await expect(button).toBeEnabled();
  }

  async expectQuota(used: number, remaining: number) {
    const overview = new ProfileOverviewPage(this.page);
    await overview.open();
    await overview.expectDownloads(used, remaining);
  }

  async deleteDraftAfterRevocation(path: string) {
    await this.goto(path);
    await this.page
      .getByRole("button", { name: "Видалити чернетку", exact: true })
      .click();
    await this.page
      .getByRole("alertdialog", { name: "Видалити цю чернетку?" })
      .getByRole("button", { name: "Видалити", exact: true })
      .click();
    await expect(this.page).toHaveURL(/\/ua\/profile\/uploads$/);
    await expect(
      this.page.getByRole("heading", {
        level: 1,
        name: "Мої моделі",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      this.page.getByRole("link", { name: "Додати модель" }),
    ).toHaveCount(0);
    await expect(this.page.locator(`a[href="${path}"]`)).toHaveCount(0);
  }
}
