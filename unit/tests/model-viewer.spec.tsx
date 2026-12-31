import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import ModelCover from "@/src/business/components/ModelCover";
import ModelViewer from "@/src/business/components/ModelViewer";
import type { LiveStage } from "@/src/business/utils/stage/liveStage";
import { HOME_VIEW } from "@/src/business/utils/stage/modelStage";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider, useTheme } from "next-themes";
import { type ReactNode, createRef } from "react";
import { Group } from "three";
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
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";
import { FakeModelStage, gltfFile } from "../mocks/model-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));

let browser: ClayBrowser;
let fetchMock: ReturnType<typeof vi.fn<(url: string) => Promise<Response>>>;
let fileNumber = 0;
/** Read files are kept for good, so every test has one of its own. */
let url = "";

beforeEach(() => {
  browser = installClayBrowser();
  fetchMock = vi.fn(async () => new Response(gltfFile("sofa")));
  vi.stubGlobal("fetch", fetchMock);
  fileNumber += 1;
  url = `/model-${fileNumber}.glb`;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  FakeModelStage.reset();
  browser.remove();
});

function page(ui: ReactNode, locale: "en" | "ua" = "ua") {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <NextIntlClientProvider
        locale={locale}
        messages={locale === "ua" ? ua : en}
      >
        {ui}
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}

/** The code of the stage and the model come one after the other. */
const settle = () =>
  act(async () => {
    await vi.dynamicImportSettled();
    await new Promise((resolve) => setTimeout(resolve));
    await vi.dynamicImportSettled();
    await new Promise((resolve) => setTimeout(resolve));
  });

describe("the model's viewer", () => {
  const cover = <span>обкладинка</span>;
  const press = (name: string) =>
    fireEvent.click(screen.getByRole("button", { name }));
  const isPressed = (name: string) =>
    screen.getByRole("button", { name }).getAttribute("aria-pressed");

  async function open(
    props: Partial<Parameters<typeof ModelViewer>[0]> = {},
    locale?: "en" | "ua",
  ) {
    const result = render(
      page(
        <ModelViewer title="Диван" source={url} cover={cover} {...props} />,
        locale,
      ),
    );
    await browser.show(result.container);
    await settle();
    return result;
  }

  it("shows the cover until the model comes in its place", async () => {
    let arrive = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          arrive = () => resolve(new Response(gltfFile("sofa")));
        }),
    );
    await open();
    expect(screen.getByRole("status").textContent).toBe("Завантажуємо 3D…");
    expect(screen.getByText("обкладинка").closest("[aria-hidden]")).toBeNull();
    expect(screen.queryByRole("img", { name: /Диван/ })).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();

    arrive();
    await settle();

    expect(screen.queryByRole("status")).toBeNull();
    expect(
      screen.getByText("обкладинка").closest('[aria-hidden="true"]'),
    ).toBeTruthy();
    expect(screen.getByRole("img", { name: "Диван, 3D-модель" })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(url);
    expect(FakeModelStage.last.shown).toEqual(["sofa"]);
  });

  it.each([
    ["the file does not come", () => fetchMock.mockRejectedValue(new Error())],
    [
      "there is no WebGL",
      () => {
        FakeModelStage.isSupported = false;
      },
    ],
  ])("keeps the cover and says so when %s", async (_, breakIt) => {
    breakIt();

    await open();

    expect(screen.getByRole("status").textContent).toBe(
      "3D-перегляд не завантажився",
    );
    expect(screen.getByText("обкладинка").closest("[aria-hidden]")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("goes back to the cover when the browser takes WebGL away", async () => {
    await open();
    const stage = FakeModelStage.last;

    fireEvent(stage.canvas, new Event("webglcontextlost"));

    expect(screen.getByRole("status").textContent).toBe(
      "3D-перегляд не завантажився",
    );
    expect(stage.isDisposed).toBe(true);
  });

  it("dresses the model in three looks", async () => {
    await open();
    expect(isPressed("Рендер")).toBe("true");

    press("Глина");
    await browser.play(1);
    expect([isPressed("Рендер"), isPressed("Глина")]).toEqual([
      "false",
      "true",
    ]);
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["clay", "clay", 1]);

    press("Каркас");
    await browser.play(1);
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["wire", "wire", 1]);
  });

  it("turns, comes closer and goes back at the press of a button", async () => {
    await open();
    press("Обертання");
    await browser.play(1);
    press("Початковий вигляд");
    await browser.play(3);
    expect(FakeModelStage.last.view).toEqual(HOME_VIEW);

    press("Повернути ліворуч");
    press("Наблизити");
    await browser.play(3);
    const { azimuth, zoom } = FakeModelStage.last.view;
    expect(azimuth).toBeCloseTo(HOME_VIEW.azimuth + Math.PI / 4);
    expect(zoom).toBe(1.25);

    press("Повернути праворуч");
    press("Віддалити");
    await browser.play(3);
    expect(FakeModelStage.last.view.azimuth).toBeCloseTo(HOME_VIEW.azimuth);
    expect(FakeModelStage.last.view.zoom).toBeCloseTo(1);
  });

  it("turns by itself until it is stopped", async () => {
    await open();
    expect(isPressed("Обертання")).toBe("true");
    await browser.play(1);
    expect(browser.isDrawing()).toBe(true);

    press("Обертання");
    await browser.play(2);

    expect(isPressed("Обертання")).toBe("false");
    expect(browser.isDrawing()).toBe(false);
  });

  it("stands still, and changes its look at once, for who prefers that", async () => {
    await browser.preferStill(true);
    await open();
    await browser.play(1);
    expect(browser.isDrawing()).toBe(false);
    expect(FakeModelStage.last.view).toEqual(HOME_VIEW);

    press("Глина");

    expect(FakeModelStage.last.looks.at(-1)).toEqual(["clay", "clay", 1]);
  });

  it("compares two looks on both sides of a line", async () => {
    await open();
    expect(screen.queryByRole("slider")).toBeNull();

    press("Порівняти");
    const line = screen.getByRole("slider", {
      name: "Межа між двома виглядами",
    });
    expect(isPressed("Порівняти")).toBe("true");
    expect(line.getAttribute("aria-valuenow")).toBe("50");
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["render", "wire", 0.5]);

    // The wires are on the left now, so something else is on the right.
    press("Каркас");
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["wire", "render", 0.5]);

    press("Порівняти");
    expect(screen.queryByRole("slider")).toBeNull();
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["wire", "wire", 1]);
  });

  it("moves the line with the keys, and never off the picture", async () => {
    await open();
    press("Порівняти");
    const line = screen.getByRole("slider");
    const after = (key: string) => {
      fireEvent.keyDown(line, { key });
      return Number(line.getAttribute("aria-valuenow"));
    };

    expect(after("ArrowRight")).toBe(54);
    expect(after("ArrowUp")).toBe(58);
    expect(after("ArrowLeft")).toBe(54);
    expect(after("ArrowDown")).toBe(50);
    expect(after("End")).toBe(96);
    expect(after("ArrowRight")).toBe(96);
    expect(after("Home")).toBe(4);
    expect(after("ArrowLeft")).toBe(4);
    // The page must not scroll meanwhile, but any other key is its own.
    expect(fireEvent.keyDown(line, { key: "Home" })).toBe(false);
    expect(fireEvent.keyDown(line, { key: "Tab" })).toBe(true);
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["render", "wire", 0.04]);
  });

  it("moves the line under the pointer that holds it", async () => {
    await open();
    press("Порівняти");
    const line = screen.getByRole("slider");
    const held = new Set<number>();
    Object.assign(line, {
      setPointerCapture: (id: number) => held.add(id),
      hasPointerCapture: (id: number) => held.has(id),
    });
    vi.spyOn(line.parentElement!, "getBoundingClientRect").mockReturnValue(
      new DOMRect(100, 0, 800, 600),
    );

    await browser.point(line, "pointermove", { clientX: 300 });
    expect(line.getAttribute("aria-valuenow")).toBe("50");

    await browser.point(line, "pointerdown", { clientX: 500 });
    await browser.point(line, "pointermove", { clientX: 300 });
    expect(line.getAttribute("aria-valuenow")).toBe("25");
    expect(line.style.left).toBe("25%");
    // The model itself stays as it was.
    expect(FakeModelStage.last.looks.at(-1)).toEqual(["render", "wire", 0.25]);
  });

  it("shows the model from the side of an axis, and turns the axes", async () => {
    const { container } = await open();
    press("Обертання");
    const axis = (name: string) => {
      const button = container.querySelector<HTMLElement>(
        `button[data-axis="${name}"]`,
      )!;
      return button.style.transform;
    };

    press("Вигляд спереду");
    await browser.play(3);
    expect(FakeModelStage.last.view).toEqual({
      azimuth: 0,
      elevation: 0.04,
      zoom: 1,
    });
    // X goes to the right, and Y comes to the viewer.
    expect(axis("x")).toBe("translate(26.0px, 0.0px)");
    expect(axis("y")).toBe("translate(0.0px, 1.0px)");

    press("Вигляд збоку");
    await browser.play(3);
    expect(FakeModelStage.last.view.azimuth).toBeCloseTo(Math.PI / 2);

    press("Вигляд згори");
    await browser.play(3);
    expect(FakeModelStage.last.view).toEqual({
      azimuth: 0,
      elevation: 1.45,
      zoom: 1,
    });
  });

  it("tells the size of the model in centimetres", async () => {
    const { container } = await open();
    expect(screen.queryByText("253 см")).toBeNull();

    press("Габарити");
    await browser.play(0.1);

    expect(isPressed("Габарити")).toBe("true");
    for (const side of ["253 см", "139 см", "74 см"])
      expect(screen.getByText(side)).toBeTruthy();
    // They lie where the stage has them in this frame.
    expect(
      container.querySelector('line[data-side="width"]')?.getAttribute("x2"),
    ).toBe("500.0");
  });

  it("says nothing of the size when the file has no units", async () => {
    await open({ isMetric: false });

    expect(screen.queryByRole("button", { name: "Габарити" })).toBeNull();
  });

  it("speaks English on the English pages", async () => {
    await open({ title: "Sofa" }, "en");

    expect(screen.getByRole("img", { name: "Sofa, 3D model" })).toBeTruthy();
    expect(
      screen.getByRole("group", { name: "How the model looks" }),
    ).toBeTruthy();
    press("Dimensions");
    expect(screen.getByText("253 cm")).toBeTruthy();
  });

  it("takes the colours of the theme, and new ones with a new theme", async () => {
    let setTheme: (theme: string) => void = () => {};
    function ThemeSwitch() {
      ({ setTheme } = useTheme());
      return null;
    }
    render(
      <style>{`* { --stage-clay: #e6d8b8 } .dark * { --stage-clay: #d9cdb2 }`}</style>,
      { container: document.head.appendChild(document.createElement("div")) },
    );
    await open({ cover: <ThemeSwitch /> });
    await browser.play(0.1);
    expect(FakeModelStage.last.colors?.clay).toBe("#e6d8b8");

    act(() => setTheme("dark"));
    await browser.play(0.1);

    expect(FakeModelStage.last.colors?.clay).toBe("#d9cdb2");
  });

  it("shows a model that is read already, and the next one in its place", async () => {
    const chair = Object.assign(new Group(), { name: "chair" });
    const { rerender, unmount } = await open({ source: chair });
    const first = FakeModelStage.last;
    expect(first.shown).toEqual(["chair"]);
    expect(fetchMock).not.toHaveBeenCalled();

    rerender(page(<ModelViewer title="Диван" source={url} cover={cover} />));
    await settle();
    expect(first.isDisposed).toBe(true);
    expect(FakeModelStage.last.shown).toEqual(["sofa"]);
    expect(document.querySelectorAll("canvas")).toHaveLength(1);

    unmount();
    expect(FakeModelStage.last.isDisposed).toBe(true);
  });

  it("makes no stage for a page that was left meanwhile", async () => {
    const { unmount } = render(
      page(<ModelViewer title="Диван" source={url} />),
    );
    unmount();
    await settle();

    expect(FakeModelStage.made).toHaveLength(0);
  });

  it("hands its stage to who needs a picture of it", async () => {
    const ref = createRef<LiveStage>();
    const { unmount } = await open({ ref });

    expect(await (await ref.current!.picture(1200, 1))?.text()).toBe(
      "1200x1200",
    );
    unmount();
    expect(ref.current).toBeNull();
  });
});

describe("the live cover of a card", () => {
  beforeEach(() =>
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }),
  );
  afterEach(() => vi.useRealTimers());

  async function showCard(previewUrl: string | null = url) {
    const { container, unmount } = render(
      <article>
        <ModelCover
          src="/cover.webp"
          alt="Диван"
          sizes="50vw"
          previewUrl={previewUrl}
        />
        <a href="#model">Диван</a>
      </article>,
    );
    await browser.show(container);
    const card = screen.getByRole("article");
    const enter = (init: PointerEventInit = {}) =>
      browser.point(card, "pointerenter", { clientX: 100, ...init });
    const stay = (ms: number) =>
      act(async () => {
        vi.advanceTimersByTime(ms);
        await vi.dynamicImportSettled();
        await vi.dynamicImportSettled();
      });

    return { card, container, enter, stay, unmount };
  }

  const isLive = () => document.querySelector("[data-live]") !== null;

  it("turns after the mouse that stays on the card", async () => {
    const { card, enter, stay } = await showCard();
    await enter();
    await stay(100);
    expect(isLive()).toBe(true);
    expect(FakeModelStage.last.shown).toEqual(["sofa"]);

    // The link covers the whole card, and is where the mouse really is.
    await browser.point(screen.getByRole("link"), "pointermove", {
      clientX: 300,
    });
    await browser.play(2);
    // A quarter of the card's 800 px is a quarter of a turn.
    expect(FakeModelStage.last.view.azimuth).toBeCloseTo(
      HOME_VIEW.azimuth - Math.PI / 2,
    );

    await browser.point(card, "pointerleave", { clientX: 900 });
    await browser.play(2);
    expect(isLive()).toBe(false);
    expect(document.querySelector("canvas")).toBeNull();
  });

  it("loads nothing for a mouse that only passes by", async () => {
    const { card, enter, stay } = await showCard();
    await enter();
    await stay(50);
    await browser.point(card, "pointerleave", {});
    await stay(500);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(FakeModelStage.made).toHaveLength(0);
  });

  it("does not come alive once the mouse is gone", async () => {
    let arrive = () => {};
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          arrive = () => resolve(new Response(gltfFile("sofa")));
        }),
    );
    const { card, enter, stay } = await showCard();
    await enter();
    await stay(100);
    await browser.point(card, "pointerleave", {});

    arrive();
    await stay(0);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(isLive()).toBe(false);
  });

  it("stays a picture under a finger, and where there is no model", async () => {
    const touched = await showCard();
    await touched.enter({ pointerType: "touch" });
    await touched.stay(500);
    touched.unmount();
    const plain = await showCard(null);
    await plain.enter();
    await plain.stay(500);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByAltText("Диван")).toBeTruthy();
  });

  it("stays a picture when the model does not come", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 404 }));
    const { enter, stay } = await showCard();

    await enter();
    await stay(500);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(isLive()).toBe(false);
  });

  it("gives the canvas back when its card goes away", async () => {
    const { enter, stay, unmount } = await showCard();
    await enter();
    await stay(100);
    const { canvas } = FakeModelStage.last;
    expect(canvas.isConnected).toBe(true);

    unmount();

    expect(canvas.parentElement).toBeNull();
    expect(browser.isDrawing()).toBe(false);
  });
});
