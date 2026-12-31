import { type Locator, type Page, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class ProfileOverviewPage extends BasePage {
  readonly heading: Locator;
  readonly planBadge: Locator;
  readonly cards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /кабінет профілю/i,
    });
    this.planBadge = page.getByText("План Pro", { exact: true });
    this.cards = page.getByRole("group", {
      name: /^(Завантажено моделей|Залишилось завантажень|Опубліковані моделі|Улюблені моделі)$/,
    });
  }

  async open() {
    await this.goto("/ua/profile");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/profile");
    await expect(this.heading).toBeVisible();
    await expect(this.planBadge).toBeVisible();
  }

  /** The month's downloads: how many are taken and how many are left. */
  async downloads() {
    const read = async (name: string) => {
      const text = await this.downloadCount(name).innerText();
      const count = /\d+/.exec(text);
      if (!count) throw new Error(`No number in "${text}"`);
      return Number(count[0]);
    };
    return {
      used: await read("Завантажено моделей"),
      remaining: await read("Залишилось завантажень"),
    };
  }

  async expectDownloads(used: number, remaining: number) {
    await expect(this.downloadCount("Завантажено моделей")).toHaveText(
      `Завантажено моделей ${used}`,
    );
    await expect(this.downloadCount("Залишилось завантажень")).toHaveText(
      new RegExp(`^${remaining}\\D`),
    );
  }

  private downloadCount(name: string) {
    return this.page.getByRole("group", { name, exact: true });
  }
}

export class ProfileSettingsPage extends BasePage {
  readonly heading: Locator;
  readonly usernameInput: Locator;
  readonly bioInput: Locator;
  readonly emailInput: Locator;
  readonly saveButton: Locator;
  readonly avatarButton: Locator;
  readonly avatarImage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /налаштування/i,
    });
    this.usernameInput = page.getByLabel("Username", { exact: true });
    this.bioInput = page.getByLabel("Про себе", { exact: true });
    this.emailInput = page.getByLabel("Email", { exact: true });
    this.saveButton = page.getByRole("button", {
      name: "Зберегти зміни",
      exact: true,
    });
    this.avatarButton = page.getByRole("button", {
      name: /^(Завантажити|Змінити) фото$/,
    });
    this.avatarImage = page.getByRole("img", {
      name: "Ваше фото",
      exact: true,
    });
  }

  async open() {
    await this.goto("/ua/profile/settings");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/profile/settings");
    await expect(this.heading).toBeVisible();
  }

  async expectProfile(username: string, bio: string, email: string) {
    await this.expectLoaded();
    await expect(this.usernameInput).toHaveValue(username);
    await expect(this.bioInput).toHaveValue(bio);
    await expect(this.emailInput).toHaveValue(email);
    await expect(this.emailInput).toHaveAttribute("readonly", "");
    await expect(this.saveButton).toBeDisabled();
  }

  async expectSaveResult(ok: boolean) {
    await expect(
      this.page.getByText(
        ok ? "Зміни успішно збережено." : "Не вдалося зберегти зміни.",
        { exact: true },
      ),
    ).toBeVisible();
  }

  async chooseAvatar(file: { name: string; mimeType: string; buffer: Buffer }) {
    const chooser = this.page.waitForEvent("filechooser");
    await this.avatarButton.click();
    await (await chooser).setFiles(file);
  }

  async expectAvatarLoaded(path: string) {
    await expect(this.avatarImage).toHaveCount(1);
    await expect(this.avatarImage).toHaveAttribute(
      "src",
      new RegExp(encodeURIComponent(`/avatars/${path}`)),
    );
    await expect
      .poll(() =>
        this.avatarImage.evaluate(
          (image: HTMLImageElement) => image.naturalWidth,
        ),
      )
      .toBeGreaterThan(0);
  }

  async removeAvatar() {
    const remove = this.page.getByRole("button", {
      name: "Прибрати фото",
      exact: true,
    });
    await remove.click();
    await this.expectSaveResult(true);
    await expect(this.avatarImage).toHaveCount(0);
    await expect(remove).toHaveCount(0);
    await expect(this.avatarButton).toBeFocused();
  }
}

export class ProfileLibraryPage extends BasePage {
  readonly heading: Locator;
  readonly tabs: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", {
      level: 1,
      name: /моя бібліотека/i,
    });
    this.tabs = page.getByRole("tablist", { name: "Моя бібліотека" });
  }

  async open() {
    await this.goto("/ua/profile/library");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/profile/library");
    await expect(this.heading).toBeVisible();
  }
}

export class ProfileUploadsPage extends BasePage {
  readonly heading: Locator;
  readonly createModelLink: Locator;
  readonly draftsHeading: Locator;
  readonly uploadedModelsHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole("heading", { level: 1, name: /мої моделі/i });
    this.createModelLink = page
      .getByRole("main")
      .getByRole("link", { name: "Додати модель", exact: true });
    this.draftsHeading = page.getByRole("heading", {
      name: "Чернетки",
      exact: true,
    });
    this.uploadedModelsHeading = page.getByRole("heading", {
      name: "Опубліковані й архівні",
      exact: true,
    });
  }

  async open() {
    await this.goto("/ua/profile/uploads");
  }

  async expectLoaded() {
    await this.expectPathname("/ua/profile/uploads");
    await expect(this.heading).toBeVisible();
  }
}

export class ProfileSidebarNav {
  readonly overviewLink: Locator;
  readonly libraryLink: Locator;
  readonly uploadsLink: Locator;
  readonly settingsLink: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    const nav = page.getByRole("navigation", { name: "Розділи кабінету" });
    this.overviewLink = nav.getByRole("link", { name: /^огляд$/i });
    this.libraryLink = nav.getByRole("link", { name: /моя бібліотека/i });
    this.uploadsLink = nav.getByRole("link", { name: /мої моделі/i });
    this.settingsLink = nav.getByRole("link", { name: /налаштування/i });
    this.signOutButton = page.getByRole("button", { name: /вийти з акаунту/i });
  }
}
