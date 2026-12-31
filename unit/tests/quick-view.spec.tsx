import messages from "@/messages/en.json";
import ModelCard from "@/src/business/components/ModelCard";
import type { CatalogModel } from "@/src/business/types/catalog";
import { Toaster } from "@/src/shared/components/Sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { toast } from "sonner";
import { vi } from "vitest";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
  within,
} from "../fixtures";
import { resetDatabase } from "../mocks/database";
import { type LiveBrowser, installLiveBrowser } from "../mocks/live-browser";
import { FakeModelStage, gltfFile } from "../mocks/model-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

vi.mock("@/src/app/[locale]/(main-pages)/catalog/download-actions", () => ({
  downloadModelAction: vi.fn(),
}));

vi.mock("next/navigation", async () => {
  const { createFavoriteNavigationMock } = await import("../mocks/favorites");
  return createFavoriteNavigationMock();
});

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

const chair: CatalogModel = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "oak-chair",
  title_ua: "Дубовий стілець",
  title_en: "Oak chair",
  description_ua: null,
  description_en: "A chair of solid oak.",
  cover_image_path: "/covers/oak-chair.webp",
  minimum_plan: "pro",
  file_format: "glb",
  download_count: 18,
  is_featured: false,
  published_at: "2026-05-01T10:00:00.000Z",
  file_size_bytes: 1_800_000,
  polygon_count: 12_400,
  creator: {
    id: "00000000-0000-4000-8000-00000000c001",
    username: "anna_studio",
    avatar_path: null,
  },
};

let browser: LiveBrowser;

/** Presses the preview button of the model's card. */
async function open(model: CatalogModel) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <ModelCard model={model} />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
  const opener = screen.getByRole("button", { name: "Preview: Oak chair" });
  opener.focus();
  fireEvent.click(opener);
  const dialog = await screen.findByRole("dialog", { name: "Oak chair" });
  return { opener, dialog, view: within(dialog) };
}

const factsOf = (dialog: HTMLElement) =>
  [...dialog.querySelectorAll("dl > div")].map((fact) => fact.textContent);

describe("Quick view", () => {
  beforeEach(() => {
    browser = installLiveBrowser();
    resetDatabase();
  });

  afterEach(() => {
    FakeModelStage.reset();
    browser.remove();
  });

  it("tells about the model, how to get it and where to go on", async () => {
    const { dialog, view } = await open(chair);

    expect(view.getByText("A chair of solid oak.")).not.toBeNull();
    expect(view.getByText("Pro")).not.toBeNull();
    expect(factsOf(dialog)).toEqual([
      "FormatGLB",
      "File size1.8 MB",
      "Polygons12,400",
    ]);
    const hrefOf = (name: string | RegExp) =>
      view.getByRole("link", { name }).getAttribute("href");
    expect(hrefOf(/anna_studio/)).toBe(
      "/en/designers/anna_studio?from=/catalog/oak-chair",
    );
    expect(hrefOf("Open the page")).toBe("/en/catalog/oak-chair");
    await waitFor(() =>
      expect(hrefOf(/download/i)).toBe("/en/login?next=%2Fcatalog"),
    );
  });

  it("leaves out what is not known", async () => {
    const { dialog, view } = await open({
      ...chair,
      description_en: null,
      creator: null,
      file_size_bytes: null,
      polygon_count: undefined,
    });

    expect(factsOf(dialog)).toEqual(["FormatGLB"]);
    expect(view.queryByText(/Designer|designer/)).toBeNull();
    expect(dialog.hasAttribute("aria-describedby")).toBe(false);
  });

  it("shows the model in 3D", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(gltfFile("chair"))),
    );
    const { dialog, view } = await open({
      ...chair,
      preview_model_path: "/demo/quick-view-chair.glb",
    });
    await browser.show(dialog);

    await view.findByRole("img", { name: "Oak chair, 3D model" });
    expect(FakeModelStage.last.shown).toEqual(["chair"]);
  });

  it("shows the cover of a model that has no 3D view", async () => {
    const { view } = await open({ ...chair, preview_model_path: null });

    expect(
      view.getByRole("img", { name: "Oak chair" }).getAttribute("data-src"),
    ).toBe("/covers/oak-chair.webp");
    expect(view.queryByRole("status")).toBeNull();
  });

  it("takes the focus itself, not its first button, and gives it back", async () => {
    const { dialog, opener, view } = await open(chair);
    expect(document.activeElement).toBe(dialog);

    fireEvent.click(view.getByRole("button", { name: "Close the preview" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("stays open under a press on a notice, and closes at one beside it", async () => {
    await open(chair);
    render(<Toaster />);
    toast("The download has started");
    const notice = await screen.findByText("The download has started");

    fireEvent.pointerDown(notice);
    expect(screen.queryByRole("dialog")).not.toBeNull();

    fireEvent.pointerDown(document.body);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it.each([/anna_studio/, "Open the page"])(
    "closes behind the link %s",
    async (name) => {
      const { view } = await open(chair);

      fireEvent.click(view.getByRole("link", { name }));

      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    },
  );
});
