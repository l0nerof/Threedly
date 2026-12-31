import { expect, test } from "../fixtures";
import type { AccessModel } from "../fixtures/local-marketplace";
import {
  localMutationTestsEnabled,
  publicationFixture,
} from "../fixtures/model-publication";

test.describe("marketplace access — isolated local accounts", () => {
  test.skip(
    !localMutationTestsEnabled,
    "Enable only with the local Supabase stack",
  );
  test.setTimeout(90_000);

  test("a guest signs in from the model's page and downloads it there", async ({
    localMarketplace,
    loginPage,
    marketplaceAccessPage,
    modelPage,
  }) => {
    const model = await localMarketplace.createModel("free", "guest");
    await marketplaceAccessPage.openModel(model);
    await modelPage.expectDownloadNote(
      "Безплатний акаунт дає 5 завантажень на місяць.",
    );
    await modelPage.downloadLink("Увійти й завантажити").click();
    const { email, password } = localMarketplace.reader;
    await loginPage.fillAndSubmit(email, password);

    await modelPage.expectLoaded(model.title_ua);
    expect((await localMarketplace.readerState()).downloads).toHaveLength(0);
    await modelPage.expectDownloadNote(
      "Залишилось 5 з 5 завантажень цього місяця.",
    );
    await marketplaceAccessPage.download(4);
    expect((await localMarketplace.readerState()).downloads).toHaveLength(1);
  });

  test("a quick view downloads over the list, and the notice above it leads to the library", async ({
    catalogPage,
    localMarketplace,
    marketplaceAccessPage,
    modelPage,
    page,
    profileLibraryPage,
    quickView,
  }) => {
    const { title_ua: title } = await localMarketplace.createModel(
      "free",
      "quick",
    );
    await marketplaceAccessPage.login(localMarketplace.reader);
    await catalogPage.open("?q=E2E access quick");
    await quickView.open(title);
    await marketplaceAccessPage.download(4);

    await page
      .getByRole("button", { name: "Моя бібліотека", exact: true })
      .click();
    await profileLibraryPage.expectLoaded();
    await quickView.open(title);
    await modelPage.expectFact("Розмір файлу", "1 кБ");
  });

  test("signing out in the header leaves a public page open and a private one to the login", async ({
    headerNav,
    localMarketplace,
    loginPage,
    marketplaceAccessPage,
    modelPage,
    page,
  }) => {
    const model = await localMarketplace.createModel("free", "sign-out");
    const { email, password } = localMarketplace.reader;
    await marketplaceAccessPage.login(localMarketplace.reader);
    await marketplaceAccessPage.openModel(model);
    await headerNav.signOut();
    await expect(modelPage.downloadLink("Увійти й завантажити")).toBeVisible();
    await modelPage.expectLoaded(model.title_ua);

    await page.goto("/ua/profile/settings");
    await loginPage.expectLoaded();
    await loginPage.fillAndSubmit(email, password);
    await expect(page).toHaveURL(/\/ua\/profile\/settings$/);
    await headerNav.signOut();
    await loginPage.expectLoaded();
  });

  test("Free is led from a Pro model to the plans and consumes no quota", async ({
    localMarketplace,
    marketplaceAccessPage,
  }) => {
    const model = await localMarketplace.createModel("pro", "pro-only");
    await marketplaceAccessPage.login(localMarketplace.reader);
    await marketplaceAccessPage.openModel(model);
    await marketplaceAccessPage.expectDownloadDenied(
      "Потрібен план Pro.",
      "Потрібен план Pro або Max, а у вас Free.",
    );
    expect((await localMarketplace.readerState()).downloads).toHaveLength(0);
    await marketplaceAccessPage.expectQuota(0, 5);
  });

  test("Free downloads five models, blocks the sixth, and can repeat a previous model", async ({
    localMarketplace,
    marketplaceAccessPage,
    page,
  }, testInfo) => {
    const models: AccessModel[] = [];
    for (let index = 1; index <= 6; index += 1)
      models.push(await localMarketplace.createModel("free", `quota-${index}`));
    await marketplaceAccessPage.login(localMarketplace.reader);
    expect((await localMarketplace.readerState()).downloads_limit_monthly).toBe(
      5,
    );
    for (const [index, model] of models.slice(0, 5).entries()) {
      await marketplaceAccessPage.openModel(model);
      await marketplaceAccessPage.download(4 - index);
    }
    await marketplaceAccessPage.expectQuota(5, 0);
    await marketplaceAccessPage.openModel(models[5]);
    const today = new Date();
    const nextMonth = new Intl.DateTimeFormat("uk-UA", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
    await marketplaceAccessPage.expectDownloadDenied(
      `Доступно з ${nextMonth}: місячний ліміт вичерпано.`,
      `Ви використали всі завантаження цього місяця: 5 з 5. Ліміт оновиться ${nextMonth}.`,
    );
    await page.screenshot({
      path: testInfo.outputPath("quota-denied.png"),
      animations: "disabled",
    });
    await marketplaceAccessPage.openModel(models[0]);
    await marketplaceAccessPage.download(0);
    await marketplaceAccessPage.expectQuota(5, 0);
    const state = await localMarketplace.readerState();
    expect(state.downloads).toHaveLength(5);
    expect(state.downloads.map((row) => row.model_id).sort()).toEqual(
      models
        .slice(0, 5)
        .map((model) => model.id)
        .sort(),
    );
  });

  test("an account without creator access cannot start an upload", async ({
    localMarketplace,
    marketplaceAccessPage,
    page,
  }) => {
    await marketplaceAccessPage.login(localMarketplace.reader);
    await page.goto("/ua/profile/uploads/new");
    await expect(
      page.getByText("Додавати моделі зараз не можна", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByLabel("Назва українською", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Опублікувати", exact: true }),
    ).toHaveCount(0);
    expect(await localMarketplace.publishedModelCount()).toBe(0);
  });

  test("another creator cannot open a private draft or read its files", async ({
    localMarketplace,
    marketplaceAccessPage,
    publicationPage,
    page,
  }) => {
    await marketplaceAccessPage.login(localMarketplace.owner);
    await publicationPage.open();
    await publicationPage.fillContent();
    await publicationPage.chooseFiles();
    const path = await publicationPage.save();
    const assets = await localMarketplace.ownedDraftAssets(
      path.split("/").at(-1) ?? "",
    );
    expect(assets).toHaveLength(2);
    for (const asset of assets) {
      const ownerRead = await localMarketplace.readPrivateAsset(
        localMarketplace.owner.id,
        asset,
      );
      expect(ownerRead.error).toBeNull();
      if (!ownerRead.data) throw new Error("Owner's private file is missing");
      const expected =
        asset.kind === "source"
          ? publicationFixture.source.buffer
          : publicationFixture.cover.buffer;
      expect(Buffer.from(await ownerRead.data.arrayBuffer())).toEqual(expected);
      const foreignRead = await localMarketplace.readPrivateAsset(
        localMarketplace.other.id,
        asset,
      );
      expect(foreignRead.error).not.toBeNull();
      expect(foreignRead.data).toBeNull();
    }
    await marketplaceAccessPage.login(localMarketplace.other);
    await page.goto(path);
    await expect(
      page.getByRole("link", { name: /повернутися|back.to.home/i }),
    ).toBeVisible();
    await expect(publicationPage.titleUa).toHaveCount(0);
    await marketplaceAccessPage.login(localMarketplace.owner);
    await page.goto(path);
    await expect(publicationPage.titleUa).toHaveValue(
      publicationFixture.titleUa,
    );
    await publicationPage.deleteDraft(path);
  });

  test("revoked upload rejects a stale editor's file save but preserves metadata editing and deletion", async ({
    localMarketplace,
    marketplaceAccessPage,
    publicationPage,
    page,
  }) => {
    await marketplaceAccessPage.login(localMarketplace.owner);
    await publicationPage.open();
    await publicationPage.fillContent();
    await publicationPage.chooseFiles();
    const path = await publicationPage.save();
    const draftId = path.split("/").at(-1) ?? "";
    const originalAssets = await localMarketplace.ownedDraftAssets(draftId);
    await localMarketplace.revokeUpload();
    await publicationPage.chooseSource({
      ...publicationFixture.source,
      name: "replacement.obj",
    });
    await publicationPage.saveButton.click();
    await expect(page.getByRole("main").getByRole("alert")).toHaveText(
      "Ваш акаунт зараз не може завантажувати файли й публікувати моделі.",
    );
    expect(await localMarketplace.ownedDraftAssets(draftId)).toEqual(
      originalAssets,
    );
    await expect(publicationPage.sourceInput).toBeDisabled();
    await page
      .getByRole("button", { name: "Повернути збережений файл", exact: true })
      .click();
    const updated = "Текст після відкликання права автора";
    await publicationPage.changeTitle(updated);
    await publicationPage.save();
    await page.reload();
    await expect(publicationPage.titleUa).toHaveValue(updated);
    await expect(publicationPage.sourceInput).toBeDisabled();
    await expect(publicationPage.coverInput).toBeDisabled();
    await publicationPage.openStep("Публікація");
    await expect(publicationPage.publishButton).toBeDisabled();
    expect(await localMarketplace.publishedModelCount()).toBe(0);
    await marketplaceAccessPage.deleteDraftAfterRevocation(path);
  });

  test("revoked creator permission blocks publishing from an already open complete draft", async ({
    localMarketplace,
    marketplaceAccessPage,
    publicationPage,
    page,
  }, testInfo) => {
    await marketplaceAccessPage.login(localMarketplace.owner);
    await publicationPage.open();
    await publicationPage.fillContent();
    await publicationPage.chooseCategory("Стільці");
    await publicationPage.chooseFiles();
    const path = await publicationPage.save();
    await publicationPage.openStep("Публікація");
    await expect(publicationPage.publishButton).toBeEnabled();
    await localMarketplace.revokeUpload();
    await publicationPage.publishButton.click();
    await expect(page.getByRole("main").getByRole("alert")).toHaveText(
      "Ваш акаунт зараз не може завантажувати файли й публікувати моделі.",
    );
    await expect(publicationPage.publishButton).toBeDisabled();
    await expect(publicationPage.titleUa).toHaveValue(
      publicationFixture.titleUa,
    );
    expect(await localMarketplace.publishedModelCount()).toBe(0);
    await page.screenshot({
      path: testInfo.outputPath("publication-denied.png"),
      animations: "disabled",
    });
    await marketplaceAccessPage.deleteDraftAfterRevocation(path);
  });
});
