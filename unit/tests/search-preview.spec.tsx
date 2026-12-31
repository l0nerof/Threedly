import ua from "@/messages/ua.json";
import { SearchPreview } from "@/src/business/components/SiteSearch/SearchPreview";
import type { FoundModel, SearchAnswer } from "@/src/business/types/search";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import { vi } from "vitest";
import {
  act,
  afterEach,
  beforeEach,
  cleanup,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
} from "../fixtures";
import { type LiveBrowser, installLiveBrowser } from "../mocks/live-browser";
import { FakeModelStage, gltfFile } from "../mocks/model-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));

let browser: LiveBrowser;
let fetchMock: ReturnType<typeof vi.fn<(url: string) => Promise<Response>>>;
/** Read files are kept for good, so every test has models of its own. */
let run = 0;

const found = (name: string): FoundModel => ({
  id: name,
  slug: name,
  title_ua: `Модель ${name}`,
  title_en: `Model ${name}`,
  description_ua: null,
  description_en: null,
  cover_image_path: `/covers/${name}.webp`,
  preview_model_path: `/${run}-${name}.glb`,
  minimum_plan: "free",
  category: null,
});

const answerOf = (parts: Partial<SearchAnswer>): SearchAnswer => ({
  text: "",
  categories: [],
  designers: [],
  models: [],
  modelsCount: 0,
  ...parts,
});

beforeEach(() => {
  browser = installLiveBrowser();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  fetchMock = vi.fn(async () => new Response(gltfFile("sofa")));
  vi.stubGlobal("fetch", fetchMock);
  run += 1;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  FakeModelStage.reset();
  browser.remove();
});

const stay = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms);
    for (let round = 0; round < 3; round += 1) await vi.dynamicImportSettled();
  });

async function open(answer: SearchAnswer, chosenId: string | null = null) {
  const page = (id: string | null) => (
    <ThemeProvider attribute="class" defaultTheme="light">
      <NextIntlClientProvider locale="ua" messages={ua}>
        <SearchPreview answer={answer} chosenId={id} />
      </NextIntlClientProvider>
    </ThemeProvider>
  );
  const result = render(page(chosenId));
  await browser.show(result.container);
  return { ...result, choose: (id: string) => result.rerender(page(id)) };
}

/** Everything that is written in it. */
const words = (container: HTMLElement) =>
  container.querySelector("[aria-hidden]")!.textContent;

const cover = (container: HTMLElement) =>
  container.querySelector("img")!.className.includes("invisible")
    ? "hidden"
    : "shown";

describe("what the search shows beside its results", () => {
  it("is the first model: its cover, and then the model itself", async () => {
    const { container } = await open(
      answerOf({ models: [found("cloud"), found("oak")] }),
    );
    expect(screen.getByText("Модель cloud")).toBeTruthy();
    expect(cover(container)).toBe("shown");
    expect(screen.queryByText("253")).toBeNull();

    await stay(140);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`/${run}-cloud.glb`);
    expect(cover(container)).toBe("hidden");
    // Across, deep and tall, in centimetres.
    expect(words(container)).toBe("Модель cloudX 253Y 139Z 74");
    await browser.play(1);
    expect(browser.isDrawing()).toBe(true);
  });

  it("loads nothing for results that are only passed by", async () => {
    const { choose, container } = await open(
      answerOf({ models: [found("a"), found("b"), found("c")] }),
    );
    await stay(100);
    choose("b");
    await stay(100);
    choose("c");
    expect(fetchMock).not.toHaveBeenCalled();

    await stay(140);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`/${run}-c.glb`);
    expect(screen.getByText("Модель c")).toBeTruthy();
    expect(container.querySelectorAll("canvas")).toHaveLength(1);
  });

  it("loads nothing on a narrow screen, where nobody sees it", async () => {
    await browser.resize(0, 0);
    const { container } = await open(answerOf({ models: [found("cloud")] }));

    await stay(140);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("shows the next model on the same stage", async () => {
    fetchMock.mockImplementation(
      async (url) => new Response(gltfFile(url.slice(1).replace(".glb", ""))),
    );
    const { choose, container, unmount } = await open(
      answerOf({ models: [found("a"), found("b")] }),
    );
    await stay(140);
    choose("b");
    expect(cover(container)).toBe("shown");
    await stay(140);

    expect(FakeModelStage.made).toHaveLength(1);
    expect(FakeModelStage.last.shown).toEqual([`${run}-a`, `${run}-b`]);
    unmount();
    expect(FakeModelStage.last.isDisposed).toBe(true);
  });

  it.each([
    ["the file does not come", () => fetchMock.mockRejectedValue(new Error())],
    [
      "there is no WebGL",
      () => {
        FakeModelStage.isSupported = false;
      },
    ],
  ])("stays a picture when %s", async (_, breakIt) => {
    breakIt();
    const { container } = await open(answerOf({ models: [found("a")] }));

    await stay(500);

    expect(cover(container)).toBe("shown");
    expect(screen.queryByText("253")).toBeNull();
  });

  it("goes back to the picture when the browser takes WebGL away", async () => {
    const { container } = await open(answerOf({ models: [found("a")] }));
    await stay(140);

    fireEvent(FakeModelStage.last.canvas, new Event("webglcontextlost"));

    expect(cover(container)).toBe("shown");
  });

  it("tells how many models a chosen category has", async () => {
    const { container } = await open(
      answerOf({
        categories: [
          {
            id: "sofas",
            slug: "sofas",
            name_ua: "Дивани",
            name_en: "Sofas",
            group: null,
            modelsCount: 14,
          },
        ],
        models: [found("a")],
      }),
      "sofas",
    );
    await stay(500);

    expect(words(container)).toBe("Дивани14 моделей");
    expect(container.querySelector('img[src*="sofas.webp"]')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("names a chosen designer", async () => {
    const { container } = await open(
      answerOf({
        designers: [
          { id: "anna", username: "anna", bio: null, avatar_path: null },
        ],
      }),
      "anna",
    );

    expect(words(container)).toBe("@anna");
  });

  it("is a scene while there is nothing to show", async () => {
    const { container } = await open(answerOf({}));

    expect(words(container)).toBe("");
    expect(container.querySelector('img[src*="all.webp"]')).toBeTruthy();
  });
});
