import en from "@/messages/en.json";
import PublicationEditor from "@/src/app/[locale]/(main-pages)/profile/uploads/components/PublicationEditor";
import { favoritesQueryKeys } from "@/src/business/queries/favorites";
import type { PublicationEditorData } from "@/src/business/types/modelPublication";
import { HOME_VIEW } from "@/src/business/utils/stage/modelStage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
  waitFor,
  within,
} from "../fixtures";
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";
import {
  boxFbx,
  demoModel,
  installPictures,
  plateObj,
  triangleGltf,
} from "../mocks/model-files";
import {
  EditorNavigationProvider,
  editorFixture,
  editorInitialData,
  installEditorBrowserApis,
  editorMocks as mocks,
  resetEditorMocks,
} from "../mocks/model-publication-editor";
import { FakeModelStage } from "../mocks/model-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));
vi.mock("@/src/business/utils/supabase/server", async () => ({
  createClient: (await import("../mocks/model-publication-editor")).editorMocks
    .serverClient,
}));
vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/model-publication-editor")).editorMocks
    .browserClient,
}));
vi.mock("next/cache", async () => ({
  revalidatePath: (await import("../mocks/model-publication-editor"))
    .editorMocks.revalidatePath,
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  ...(
    await import("../mocks/model-management")
  ).createModelManagementNavigationMock(),
}));

const words = en.Profile.uploads.editor;

let browser: ClayBrowser;
let cleanupEditor: () => void;
let client: QueryClient;

beforeEach(() => {
  resetEditorMocks(true);
  cleanupEditor = installEditorBrowserApis();
  browser = installClayBrowser();
  installPictures();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:55321");
  vi.spyOn(crypto, "randomUUID").mockReturnValue(
    "00000000-0000-0000-0000-00000000f201",
  );
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(favoritesQueryKeys.currentUser(), editorFixture.user.id);
  client.setQueryData(favoritesQueryKeys.sessionRevision(), 0);
});

afterEach(() => {
  cleanup();
  client.clear();
  localStorage.clear();
  FakeModelStage.reset();
  browser.remove();
  cleanupEditor();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** The code of the stage, the file and the canvas come one after another. */
const settle = () =>
  act(async () => {
    for (let turn = 0; turn < 4; turn += 1) {
      await vi.dynamicImportSettled();
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
  });

async function open(initial: PublicationEditorData | null = null) {
  const result = render(
    <QueryClientProvider client={client}>
      <ThemeProvider attribute="class" defaultTheme="light">
        <NextIntlClientProvider locale="en" messages={en}>
          <EditorNavigationProvider>
            <PublicationEditor
              ownerId={editorFixture.user.id}
              canUpload
              categoryGroups={editorFixture.categories}
              initial={initial}
            />
          </EditorNavigationProvider>
        </NextIntlClientProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
  await browser.show(result.container);
  return result;
}

/** A draft that has only this file so far. */
function savedDraft(name = "sofa.glb"): PublicationEditorData {
  const data = editorInitialData();
  const extension = name.split(".").at(-1)!;
  return {
    ...data,
    draft: { ...data.draft, title_ua: "", title_en: "", category_id: null },
    source: { ...data.source!, name, extension },
    cover: null,
    coverUrl: null,
  };
}

const button = (name: string) => screen.getByRole("button", { name });
const press = async (name: string) => {
  fireEvent.click(button(name));
  await settle();
};
const choose = async (file: File) => {
  fireEvent.change(screen.getByLabelText(words.chooseSource), {
    target: { files: [file] },
  });
  await settle();
};
const goTo = async (step: "file" | "details" | "cover") => {
  const bar = screen.getByRole("navigation", { name: words.steps.label });
  fireEvent.click(
    within(bar).getByRole("button", { name: new RegExp(words.steps[step]) }),
  );
  await settle();
};
const model = () => screen.queryByRole("img", { name: /, 3D model$/ });
/** What the page tells about the model. */
const fact = (name: string) =>
  screen.getByText(name, { selector: "dt" }).nextElementSibling?.textContent;
const coverPicture = () => screen.queryByRole("img", { name: words.coverAlt });

describe("the file of a draft in 3D", () => {
  it("stands on the stage as soon as it is chosen, before anything is sent", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));

    expect(model()?.getAttribute("aria-label")).toBe(
      "velvet-tuxedo-sofa.glb, 3D model",
    );
    expect(FakeModelStage.open).toHaveLength(1);
    expect(fact("Triangles")).toBe("4,168");
    expect(fact("Materials")).toBe("2");
    expect(fact("Size")).toBe("210 × 90 × 74 cm");
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.upload).not.toHaveBeenCalled();
  });

  it("makes way for another file, even one that looks the same from outside", async () => {
    await open();
    const [square, corner] = ["f 1 2 3 4\n", "f 1 2 3  \n"].map(
      (face) =>
        new File([`v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0\n${face}`], "tile.obj"),
    );
    expect(corner.size).toBe(square.size);

    await choose(square);
    expect(fact("Triangles")).toBe("2");
    await choose(corner);
    expect(fact("Triangles")).toBe("1");
  });

  it("says what the file points to but does not hold", async () => {
    await open();
    await choose(plateObj("mtllib plate.mtl"));

    expect(model()).toBeTruthy();
    expect(screen.getByText(/does not contain: plate\.mtl/)).toBeTruthy();
    // An OBJ does not tell its units.
    expect(screen.queryByText("Size", { selector: "dt" })).toBeNull();
  });

  it("can be put on its feet when the file does not tell which way is up", async () => {
    await open();
    await choose(boxFbx());
    expect(fact("Size")).toBe("80 × 40 × 90 cm");

    const up = screen.getByRole("group", { name: words.stage.up });
    fireEvent.click(within(up).getByRole("button", { name: "Z" }));
    await settle();

    expect(fact("Size")).toBe("80 × 90 × 40 cm");
    expect(
      within(up).getByRole("button", { name: "Z", pressed: true }),
    ).toBeTruthy();
    expect(FakeModelStage.open).toHaveLength(1);
  });

  it("does not ask which way is up when the file tells", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));

    expect(screen.queryByRole("group", { name: words.stage.up })).toBeNull();
  });

  it("tells what an unfinished file lacks, and lets it be saved all the same", async () => {
    await open();
    await choose(triangleGltf({ data: "scene.bin" }));

    expect(model()).toBeNull();
    expect(screen.getByText(words.stage.failed)).toBeTruthy();
    expect(screen.getByText(/It lacks: scene\.bin/)).toBeTruthy();
    // The same file would fail again.
    expect(screen.queryByRole("button", { name: words.retry })).toBeNull();
    expect(button(words.save)).toHaveProperty("disabled", false);
  });

  it("says plainly which files a browser does not show", async () => {
    await open();
    await choose(new File(["zip"], "sofa.zip"));

    expect(screen.getByText(words.stage.unviewable)).toBeTruthy();
    await goTo("cover");
    expect(button(words.chooseCover)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: words.camera.open }),
    ).toBeNull();
  });

  it("is still there when the first save moves the draft to its own page", async () => {
    const first = await open();
    const file = demoModel("velvet-tuxedo-sofa");
    await choose(file);
    fireEvent.click(button(words.save));
    await screen.findByText(words.notices.saved);
    first.unmount();

    const draft = savedDraft(file.name);
    await open({ ...draft, source: { ...draft.source!, size: file.size } });
    await settle();

    expect(model()).toBeTruthy();
    expect(mocks.download).not.toHaveBeenCalled();
  });

  it("asks the storage for a saved file only when it is wanted", async () => {
    mocks.download.mockResolvedValue({
      data: demoModel("velvet-tuxedo-sofa"),
      error: null,
    });
    await open(savedDraft());
    await goTo("file");
    expect(model()).toBeNull();
    expect(mocks.download).not.toHaveBeenCalled();

    await press(words.stage.show);

    expect(model()).toBeTruthy();
    expect(mocks.storageFrom).toHaveBeenLastCalledWith("model-draft-files");
    expect(mocks.download).toHaveBeenCalledExactlyOnceWith(
      "00000000-0000-0000-0000-00000000a901/00000000-0000-0000-0000-00000000f201/00000000-0000-0000-0000-00000000f401.glb",
    );
    // The button is gone, and the keyboard is where it was.
    expect(document.activeElement).toBe(
      screen.getByRole("group", { name: "sofa.glb" }),
    );
  });

  it("does not blame the file when the connection failed, and tries again", async () => {
    mocks.download
      .mockResolvedValueOnce({
        data: null,
        error: new Error("Failed to fetch"),
      })
      .mockResolvedValue({
        data: demoModel("velvet-tuxedo-sofa"),
        error: null,
      });
    await open(savedDraft());
    await goTo("file");
    await press(words.stage.show);

    expect(screen.getByRole("alert").textContent).toBe(
      `${words.stage.failed}${words.stage.notLoaded}`,
    );
    await press(words.retry);

    expect(screen.queryByRole("alert")).toBeNull();
    expect(model()).toBeTruthy();
  });
});

describe("a cover taken from the model", () => {
  it("is a square picture of the model, sent with the draft", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("cover");
    // The step that is closed has let its stage go.
    expect(FakeModelStage.open).toHaveLength(1);
    expect(FakeModelStage.last.hasGrid).toBe(false);

    await press(words.camera.take);

    expect(coverPicture()).toBeTruthy();
    expect(screen.getByText("velvet-tuxedo-sofa.webp")).toBeTruthy();
    expect(document.activeElement).toBe(button(words.replaceCover));
    expect(FakeModelStage.open).toHaveLength(0);

    fireEvent.click(button(words.save));
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledTimes(2));
    const picture = mocks.upload.mock.calls
      .map(([, file]) => file as File)
      .find((file) => file.type === "image/webp");
    expect(picture?.name).toBe("velvet-tuxedo-sofa.webp");
    expect(await picture?.text()).toBe("1200x1200");
  });

  it("starts from where the camera was left", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("cover");
    expect(FakeModelStage.last.views[0]).toEqual(HOME_VIEW);

    await press("Turn right");
    await goTo("details");
    await goTo("cover");
    const left = { ...HOME_VIEW, azimuth: HOME_VIEW.azimuth - Math.PI / 4 };
    expect(FakeModelStage.last.views[0]).toEqual(left);

    await press(words.camera.take);
    await press(words.camera.open);
    expect(FakeModelStage.last.views[0]).toEqual(left);
  });

  it("leaves the picture that is there until a new one is taken", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("cover");
    fireEvent.change(screen.getByLabelText(words.chooseCover), {
      target: { files: [new File(["x"], "photo.png", { type: "image/png" })] },
    });
    await settle();
    expect(screen.getByText("photo.png")).toBeTruthy();

    await press(words.camera.open);
    expect(coverPicture()).toBeNull();
    expect(document.activeElement).toBe(button(words.camera.take));

    await press(words.camera.keep);
    expect(screen.getByText("photo.png")).toBeTruthy();
    expect(document.activeElement).toBe(button(words.replaceCover));
  });

  it("can be taken from a file that was saved before", async () => {
    let arrive = () => {};
    mocks.download.mockReturnValue(
      new Promise((resolve) => {
        arrive = () =>
          resolve({ data: demoModel("velvet-tuxedo-sofa"), error: null });
      }),
    );
    await open(savedDraft());
    await goTo("cover");
    // Nothing is loaded for who came with a picture of their own.
    expect(mocks.download).not.toHaveBeenCalled();
    await press(words.camera.open);

    const take = button(words.camera.take);
    expect(document.activeElement).toBe(take);
    expect(take.getAttribute("aria-disabled")).toBe("true");
    await press(words.camera.take);
    expect(coverPicture()).toBeNull();

    arrive();
    await settle();
    expect(document.activeElement).toBe(take);
    await press(words.camera.take);
    expect(screen.getByText("sofa.webp")).toBeTruthy();
  });

  it("lets a file that did not come be asked for again", async () => {
    mocks.download
      .mockResolvedValueOnce({
        data: null,
        error: new Error("Failed to fetch"),
      })
      .mockResolvedValue({
        data: demoModel("velvet-tuxedo-sofa"),
        error: null,
      });
    await open(savedDraft());
    await goTo("cover");
    await press(words.camera.open);
    expect(screen.getByRole("alert").textContent).toContain(
      en.ModelViewer.error,
    );

    await press(words.retry);
    expect(model()).toBeTruthy();
  });

  it("leaves the way to an image where there is no WebGL", async () => {
    FakeModelStage.isSupported = false;
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("cover");

    expect(screen.getByRole("alert").textContent).toBe(en.ModelViewer.error);
    const take = button(words.camera.take);
    expect(take.getAttribute("aria-disabled")).toBe("true");
    expect(button(words.chooseCover)).toBeTruthy();
  });

  it("says so when the picture did not come out", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("cover");
    FakeModelStage.hasPictures = false;
    await press(words.camera.take);

    expect(screen.getByRole("alert").textContent).toBe(words.camera.failed);
    FakeModelStage.hasPictures = true;
    await press(words.camera.take);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(coverPicture()).toBeTruthy();
  });
});

describe("a title from the name of the file", () => {
  const field = (name: string) => screen.getByRole("textbox", { name });
  const { titleUa, titleEn } = en.Profile.uploads.form;
  const suggestion = "From the file name: Velvet tuxedo sofa";

  it("is offered for each title that is still empty", async () => {
    await open();
    await choose(demoModel("velvet-tuxedo-sofa"));
    await goTo("details");
    const [, forEnglish] = screen.getAllByRole("button", { name: suggestion });

    fireEvent.click(forEnglish);
    await settle();

    expect(field(titleEn)).toHaveProperty("value", "Velvet tuxedo sofa");
    expect(document.activeElement).toBe(field(titleEn));
    expect(field(titleUa)).toHaveProperty("value", "");
    expect(screen.getAllByRole("button", { name: suggestion })).toHaveLength(1);
  });

  it("is not made up from a name that says nothing", async () => {
    await open();
    await choose(new File(["v 0 0 0"], "untitled.obj"));
    await goTo("details");

    expect(
      screen.queryByRole("button", { name: /From the file name/ }),
    ).toBeNull();
  });
});
