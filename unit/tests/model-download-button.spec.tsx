import enMessages from "@/messages/en.json";
import uaMessages from "@/messages/ua.json";
import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import DownloadNote from "@/src/business/components/DownloadNote";
import {
  modelDownloadErrorKeys,
  modelDownloadQueryKeys,
} from "@/src/business/constants/modelDownload";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { Toaster, toast } from "sonner";
import { vi } from "vitest";
import {
  act,
  afterEach,
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
} from "../fixtures";
import {
  addDesigner,
  addDownload,
  database,
  resetDatabase,
} from "../mocks/database";
import {
  type MatchMediaController,
  installMatchMediaMock,
} from "../mocks/match-media";
import {
  createDeferredDownload,
  downloadActionMock,
  downloadRouterPushMock,
  downloadRouterRefreshMock,
  downloadUiFixture,
} from "../mocks/model-download-ui";

vi.mock(
  "@/src/app/[locale]/(main-pages)/catalog/download-actions",
  async () => {
    const { downloadActionMock } = await import("../mocks/model-download-ui");
    return { downloadModelAction: downloadActionMock };
  },
);
vi.mock("next/navigation", async () => {
  const { createDownloadNavigationMock } =
    await import("../mocks/model-download-ui");
  return createDownloadNavigationMock();
});

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

let media: MatchMediaController;
let downloads: string[];
let queryClient: QueryClient;

function captureDownload(event: MouseEvent) {
  if (
    event.target instanceof HTMLAnchorElement &&
    event.target.hasAttribute("download")
  ) {
    event.preventDefault();
    downloads.push(event.target.href);
  }
}

function renderButton(
  options: {
    details?: string;
    fileId?: string;
    fileName?: string;
    labelClassName?: string;
    locale?: "ua" | "en";
    minimumPlan?: CatalogPlanKey;
    size?: "lg" | "sm";
  } = {},
) {
  const { locale = "en", minimumPlan = "free", ...buttonProps } = options;
  render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider
        locale={locale}
        messages={locale === "ua" ? uaMessages : enMessages}
      >
        <DownloadModelButton
          modelId={downloadUiFixture.modelId}
          minimumPlan={minimumPlan}
          {...buttonProps}
        />
        <p data-testid="note">
          <DownloadNote
            modelId={downloadUiFixture.modelId}
            minimumPlan={minimumPlan}
          />
        </p>
        <Toaster />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

const READER = "00000000-0000-0000-0000-00000000a001";

/** A member, on the Free plan unless said otherwise. */
function signIn(profile: Parameters<typeof addDesigner>[1] = {}) {
  addDesigner("reader", { id: READER, can_upload: false, ...profile });
  database.viewerId = READER;
}

async function expectNote(text: string) {
  await waitFor(() =>
    expect(screen.getByTestId("note").textContent).toBe(text),
  );
}

/** What the server does when it lets the member have the model. */
function letDownload() {
  downloadActionMock.mockImplementation(async ({ modelId }) => {
    if (!database.tables.downloads.some(({ model_id }) => model_id === modelId))
      addDownload(READER, modelId);
    return { ok: true, url: downloadUiFixture.url };
  });
}

beforeEach(() => {
  resetDatabase();
  signIn();
  vi.clearAllMocks();
  downloadActionMock
    .mockReset()
    .mockResolvedValue({ ok: true, url: downloadUiFixture.url });
  media = installMatchMediaMock();
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  downloads = [];
  document.addEventListener("click", captureDownload, true);
});

afterEach(() => {
  toast.dismiss();
  document.removeEventListener("click", captureDownload, true);
  media.cleanup();
  queryClient.clear();
  vi.useRealTimers();
});

describe("DownloadModelButton", () => {
  it("starts the authorized attachment download and refreshes cached lists and server data", async () => {
    for (const key of modelDownloadQueryKeys)
      queryClient.setQueryData([...key, "unit-list"], ["cached"]);
    queryClient.setQueryData(["unrelated"], ["cached"]);
    renderButton();

    fireEvent.click(
      screen.getByRole("button", { name: enMessages.Downloads.button }),
    );

    await waitFor(() => expect(downloads).toEqual([downloadUiFixture.url]));
    expect(downloadActionMock).toHaveBeenCalledWith({
      modelId: downloadUiFixture.modelId,
    });
    expect(downloadRouterRefreshMock).toHaveBeenCalledOnce();
    for (const key of modelDownloadQueryKeys) {
      expect(
        queryClient.getQueryState([...key, "unit-list"])?.isInvalidated,
      ).toBe(true);
    }
    expect(queryClient.getQueryState(["unrelated"])?.isInvalidated).toBe(false);
    expect(document.querySelector("a[download]")).toBeNull();
  });

  it("blocks repeated clicks while pending and allows a free retry afterward", async () => {
    const deferred = createDeferredDownload();
    downloadActionMock.mockReturnValueOnce(deferred.promise);
    renderButton();
    const button = screen.getByRole("button", {
      name: enMessages.Downloads.button,
    });
    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
    });

    expect(downloadActionMock).toHaveBeenCalledOnce();
    expect(
      screen
        .getByRole("button", { name: enMessages.Downloads.pending })
        .getAttribute("aria-busy"),
    ).toBe("true");
    expect(button).toHaveProperty("disabled", true);
    expect(button.textContent).toBe("Preparing…");
    expect(downloads).toEqual([]);

    deferred.resolve({ ok: true, url: downloadUiFixture.url });
    fireEvent.click(
      await screen.findByRole("button", { name: enMessages.Downloads.button }),
    );
    await waitFor(() => expect(downloads).toHaveLength(2));
    expect(downloadActionMock).toHaveBeenCalledTimes(2);
  });

  it("sends an explicit file ID and names the file even without a visible label", async () => {
    renderButton({
      fileId: downloadUiFixture.file.id,
      fileName: downloadUiFixture.file.file_name,
      labelClassName: "hidden",
    });
    fireEvent.click(screen.getByRole("button", { name: "Download chair.obj" }));
    await waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloadActionMock).toHaveBeenCalledWith({
      modelId: downloadUiFixture.modelId,
      fileId: downloadUiFixture.file.id,
    });
  });

  it("says on the button itself what will be downloaded", () => {
    renderButton({ details: "GLB · 1.8 MB" });

    expect(
      screen.getByRole("button", { name: "Download GLB · 1.8 MB" }).textContent,
    ).toBe("Download GLB · 1.8 MB");
  });

  it.each(Object.entries(modelDownloadErrorKeys))(
    "shows the localized %s failure without downloading or refreshing",
    async (error, key) => {
      const knownError = Object.keys(modelDownloadErrorKeys).find(
        (candidate): candidate is keyof typeof modelDownloadErrorKeys =>
          candidate === error,
      );
      if (!knownError) throw new Error("Unknown download error.");
      downloadActionMock.mockResolvedValueOnce({
        ok: false,
        error: knownError,
      });
      renderButton();
      fireEvent.click(
        screen.getByRole("button", { name: enMessages.Downloads.button }),
      );

      expect(
        await screen.findByText(enMessages.Downloads.errors[key]),
      ).toBeTruthy();
      expect(downloads).toEqual([]);
      expect(downloadRouterRefreshMock).not.toHaveBeenCalled();
      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: enMessages.Downloads.button }),
        ).toHaveProperty("disabled", false),
      );
    },
  );

  it("handles a rejected action with a recoverable generic error", async () => {
    downloadActionMock.mockRejectedValueOnce(new Error("Network unavailable"));
    renderButton();
    fireEvent.click(
      screen.getByRole("button", { name: enMessages.Downloads.button }),
    );
    expect(
      await screen.findByText(enMessages.Downloads.errors.generic),
    ).toBeTruthy();
    expect(downloads).toEqual([]);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: enMessages.Downloads.button }),
      ).toHaveProperty("disabled", false),
    );
    fireEvent.click(
      screen.getByRole("button", { name: enMessages.Downloads.button }),
    );
    await waitFor(() => expect(downloads).toHaveLength(1));
  });

  it("leads a guest to the login and from there back to the page", async () => {
    database.viewerId = null;
    renderButton();

    const link = await screen.findByRole("link", {
      name: "Sign in to download",
    });
    expect(link.getAttribute("href")).toBe("/en/login?next=%2Fcatalog");
    expect(link.textContent).toBe("Download");
    await expectNote("A free account gives 5 downloads a month.");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("gives a member the last one, and says that it can be repeated", async () => {
    for (const model of ["b", "c", "d", "e"]) addDownload(READER, model);
    addDownload("someone-else", "f");
    letDownload();
    renderButton();
    await expectNote("1 of 5 downloads left this month.");

    fireEvent.click(screen.getByRole("button", { name: "Download" }));

    expect(await screen.findByText("The download has started")).toBeTruthy();
    expect(screen.getByText("0 of 5 downloads left this month.")).toBeTruthy();
    await expectNote(
      "You have already downloaded this model this month. Doing it again does not use up your limit.",
    );
    expect(
      screen.getByRole("button", { name: "Download again" }).textContent,
    ).toBe("Again");

    fireEvent.click(screen.getByRole("button", { name: "My library" }));
    expect(downloadRouterPushMock).toHaveBeenCalledWith("/en/profile/library");
  });

  it.each([
    [
      "free",
      "pro",
      "Pro plan",
      "Requires the Pro or Max plan, and yours is Free.",
    ],
    ["pro", "max", "Max plan", "Requires the Max plan, and yours is Pro."],
  ] as const)(
    "leads a %s member from a %s model to the plans",
    async (plan_key, minimumPlan, label, note) => {
      resetDatabase();
      signIn({ plan_key });
      renderButton({ minimumPlan });

      const link = await screen.findByRole("link");
      expect(link.getAttribute("href")).toBe("/en/pricing");
      expect(link.textContent).toBe(label);
      expect(link.getAttribute("aria-label")).toBe(
        `Requires the ${label}. See the plans`,
      );
      await expectNote(note);
    },
  );

  it("lets the higher plan have the models of the lower ones", async () => {
    resetDatabase();
    signIn({ plan_key: "max", downloads_limit_monthly: 100 });
    renderButton({ minimumPlan: "pro" });

    await expectNote("100 of 100 downloads left this month.");
    expect(screen.getByRole("button", { name: "Download" })).toBeTruthy();
  });

  it("says when a used up limit starts anew, by the calendar of the database", async () => {
    // Already the next year in Kyiv, but not in UTC.
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2026-12-31T22:30:00Z"),
    });
    for (let model = 1; model <= 5; model += 1)
      addDownload(READER, `other-${model}`, "2026-12-01T00:00:00.000Z");
    renderButton({ size: "lg" });

    const link = await screen.findByRole("link", {
      name: "Available from January 1: the monthly limit is used up. See the plans",
    });
    expect(link.getAttribute("href")).toBe("/en/pricing");
    expect(link.textContent).toBe("See the plans");
    await expectNote(
      "You have used 5 of 5 downloads this month. The limit resets on January 1.",
    );
  });

  it.each([
    ["en", "From Jan 1"],
    ["ua", "З 1 січ."],
  ] as const)(
    "names that day in a word or two on a small button (%s)",
    async (locale, label) => {
      vi.useFakeTimers({
        toFake: ["Date"],
        now: new Date("2026-12-31T22:30:00Z"),
      });
      for (let model = 1; model <= 5; model += 1)
        addDownload(READER, `other-${model}`, "2026-12-01T00:00:00.000Z");
      renderButton({ locale });

      const link = await screen.findByRole("link");
      expect(link.textContent?.replace(/\s/g, " ")).toBe(label);
    },
  );

  it("still gives what was downloaded this month when the limit is used up", async () => {
    for (const model of [downloadUiFixture.modelId, "b", "c", "d", "e"])
      addDownload(READER, model);
    renderButton({ details: "GLB · 1.8 MB", size: "lg" });

    expect(
      (await screen.findByRole("button", { name: /again$/ })).textContent,
    ).toBe("Download GLB · 1.8 MB again");
  });

  it("does not count what was downloaded last month", async () => {
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2026-12-01T00:00:00Z"),
    });
    addDownload(READER, downloadUiFixture.modelId, "2026-11-30T23:59:59.000Z");
    renderButton();

    await expectNote("5 of 5 downloads left this month.");
    expect(screen.getByRole("button", { name: "Download" })).toBeTruthy();
  });

  it("promises nothing while the month cannot be read, and still downloads", async () => {
    database.broken.add("get_profile_overview");
    renderButton({ minimumPlan: "pro" });

    fireEvent.click(screen.getByRole("button", { name: "Download" }));

    expect(await screen.findByText("The download has started")).toBeTruthy();
    expect(downloads).toHaveLength(1);
    expect(screen.queryByText(/left this month/)).toBeNull();
    await expectNote(
      "Requires the Pro or Max plan. Downloading it again this month does not use up your limit.",
    );
  });

  it.each([
    ["unauthorized", "Sign in", "/en/login?next=%2Fcatalog%3Fq%3Dsofa"],
    ["plan_required", "See the plans", "/en/pricing"],
    ["quota_exceeded", "See the plans", "/en/pricing"],
  ] as const)(
    "leads on when the server answers %s after all",
    async (error, label, href) => {
      window.history.replaceState(null, "", "/en/catalog?q=sofa");
      downloadActionMock.mockResolvedValueOnce({ ok: false, error });
      renderButton();
      await expectNote("5 of 5 downloads left this month.");
      // Meanwhile the limit was used up in another tab.
      for (let model = 1; model <= 5; model += 1)
        addDownload(READER, `other-${model}`);

      fireEvent.click(screen.getByRole("button", { name: "Download" }));
      fireEvent.click(await screen.findByRole("button", { name: label }));

      expect(downloadRouterPushMock).toHaveBeenCalledWith(href);
      await waitFor(() =>
        expect(screen.getByRole("link").textContent).toMatch(/^From /),
      );
    },
  );

  it("renders the Ukrainian quota message", async () => {
    downloadActionMock.mockResolvedValueOnce({
      ok: false,
      error: "quota_exceeded",
    });
    renderButton({ locale: "ua" });
    fireEvent.click(
      screen.getByRole("button", { name: uaMessages.Downloads.button }),
    );
    expect(
      await screen.findByText(uaMessages.Downloads.errors.quotaExceeded),
    ).toBeTruthy();
    expect(downloads).toEqual([]);
  });
});
