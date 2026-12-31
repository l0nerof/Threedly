import ua from "@/messages/ua.json";
import HeroScene, {
  type HeroPiece,
} from "@/src/business/components/Hero/HeroScene";
import { LIVING_ROOM } from "@/src/business/constants/rooms";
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
  within,
} from "../fixtures";
import { type LiveBrowser, installLiveBrowser } from "../mocks/live-browser";
import { gltfFile } from "../mocks/model-stage";
import { FakeSceneStage } from "../mocks/scene-stage";

vi.mock("@/src/business/utils/scene/sceneStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  SceneStage: (await import("../mocks/scene-stage")).FakeSceneStage,
}));

/** A room of 800 × 600 px is so far across that half a turn is π. */
const WIDTH = 800;
const SOFA = "velvet-tuxedo-sofa";
const CHAIR = "leather-lounge-chair";

const pieces: HeroPiece[] = LIVING_ROOM.pieces.map((piece) => ({
  ...piece,
  title: `Модель ${piece.slug}`,
  href: `/catalog/${piece.slug}`,
  cover: `/demo/${piece.slug}.webp`,
  plan: "pro",
  author: "demo_studio",
}));

let browser: LiveBrowser;
let fetchMock: ReturnType<typeof vi.fn<(url: string) => Promise<Response>>>;

beforeEach(() => {
  browser = installLiveBrowser();
  fetchMock = vi.fn(
    async (url) =>
      new Response(gltfFile(url.replace("/demo/", "").replace(".glb", ""))),
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  FakeSceneStage.reset();
  browser.remove();
});

/** The code of the room and its models come one after the other. */
const settle = () =>
  act(async () => {
    for (let round = 0; round < 3; round += 1) {
      await vi.dynamicImportSettled();
      await new Promise((resolve) => setTimeout(resolve));
    }
  });

async function openRoom() {
  const result = render(
    <ThemeProvider attribute="class" defaultTheme="light">
      <NextIntlClientProvider locale="ua" messages={ua}>
        <HeroScene pieces={pieces}>
          <h1>Threedly</h1>
        </HeroScene>
      </NextIntlClientProvider>
    </ThemeProvider>,
  );
  await browser.show(result.container);
  await settle();
  return result;
}

/** Until the last bucket, and one more frame with the piece that is picked. */
async function finishRender() {
  await browser.play(3);
  await browser.play(0.1);
}

async function openRendered() {
  const result = await openRoom();
  await finishRender();
  return result;
}

const room = () => FakeSceneStage.last;
const host = () => room().canvas.parentElement!;
const at = FakeSceneStage.at;
const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const thumbnail = (slug: string) =>
  screen.getByRole("button", { name: `Модель ${slug}` });
/** The page that the tag over the picked piece leads to. */
const tagLink = () =>
  screen
    .queryByRole("link", { name: "Відкрити модель" })
    ?.getAttribute("href") ?? null;

async function drag(
  from: ReturnType<typeof at>,
  to: ReturnType<typeof at>,
  init: PointerEventInit = {},
) {
  await browser.point(host(), "pointerdown", { ...from, ...init });
  await browser.point(host(), "pointermove", { ...to, ...init });
  await browser.point(host(), "pointerup", { ...to, ...init });
}

describe("the room of the first screen", () => {
  it("comes in wires, is rendered in buckets and then shows a piece", async () => {
    await openRoom();
    await browser.play(0.2);

    expect([...room().models.keys()].sort()).toEqual(
      LIVING_ROOM.pieces.map(({ slug }) => slug).sort(),
    );
    expect(room().models.get(SOFA)).toBe(SOFA);
    expect(room().pictures.at(-1)).toEqual({ look: "render", before: "wire" });
    expect(tagLink()).toBeNull();

    await finishRender();

    expect(room().pictures.at(-1)).toEqual({ look: "render" });
    expect(room().marks).toEqual({ [SOFA]: "accent" });
    expect(thumbnail(SOFA).getAttribute("aria-pressed")).toBe("true");
    expect(tagLink()).toBe(`/ua/catalog/${SOFA}`);
    expect(screen.getByText("@demo_studio")).toBeTruthy();
    // Its sides in centimetres.
    for (const side of ["253", "139", "74"])
      expect(screen.getByText(side)).toBeTruthy();
  });

  it("keeps a place for its buttons, which work once it is there", async () => {
    const bring = fetchMock.getMockImplementation()!;
    let arrive = () => {};
    const arrival = new Promise<void>((resolve) => {
      arrive = resolve;
    });
    await forgetModels();
    fetchMock.mockImplementation((url) => arrival.then(() => bring(url)));
    await openRoom();

    const name = "Повернути сцену як була";
    expect(screen.getByLabelText(name)).toBeTruthy();
    expect(screen.queryByRole("button", { name })).toBeNull();

    arrive();
    await settle();

    expect(screen.getByRole("button", { name })).toBeTruthy();
  });

  it("does not take the piece away that the visitor was faster to pick", async () => {
    await openRoom();
    await browser.play(0.2);
    fireEvent.click(thumbnail(CHAIR));

    await browser.play(3);

    expect(tagLink()).toBe(`/ua/catalog/${CHAIR}`);
  });

  it("picks what is pressed, in the room or in the row below it", async () => {
    await openRendered();
    const { x, z } = room().placeOf(CHAIR);

    await drag(at(x, z), at(x, z));
    expect(tagLink()).toBe(`/ua/catalog/${CHAIR}`);
    expect(thumbnail(CHAIR).getAttribute("aria-pressed")).toBe("true");
    expect(thumbnail(SOFA).getAttribute("aria-pressed")).toBe("false");

    // The floor between the pieces.
    await drag(at(-3, -2.5), at(-3, -2.5));
    expect(tagLink()).toBeNull();

    fireEvent.click(thumbnail(SOFA));
    expect(tagLink()).toBe(`/ua/catalog/${SOFA}`);
  });

  it("moves a piece over the floor, and never out of the room", async () => {
    await openRendered();
    const camera = room().camera!;
    const before = room().placeOf(SOFA);

    // Held off its middle, it does not jump under the pointer.
    await drag(at(before.x + 0.2, before.z), at(before.x + 1.2, before.z + 1));
    await browser.play(0.1);
    const onItsWay = room().placeOf(SOFA);
    expect(onItsWay.x).toBeGreaterThan(before.x);
    expect(onItsWay.x).toBeLessThan(before.x + 0.9);
    await browser.play(3);
    const moved = room().placeOf(SOFA);
    expect(moved.x).toBeCloseTo(before.x + 1);
    expect(moved.z).toBeCloseTo(before.z + 1);
    expect(moved.lift).toBe(0);
    expect(room().camera!.target).toEqual(camera.target);

    await drag(at(moved.x, moved.z), at(90, -90));
    await browser.play(3);
    expect(room().placeOf(SOFA)).toMatchObject({ x: 3.1, z: -2.1 });
  });

  it("lets a hand shake a little without moving anything", async () => {
    await openRendered();
    const before = room().placeOf(SOFA);
    const { clientX, clientY } = at(before.x, before.z);

    await drag({ clientX, clientY }, { clientX: clientX + 5, clientY });
    await browser.play(1);

    expect(room().placeOf(SOFA)).toEqual(before);
  });

  it("turns under a drag of the floor, and goes back at a press", async () => {
    await openRendered();
    press("Зупинити рух фонів");
    await browser.play(3);
    const { azimuth, elevation } = room().camera!;
    const place = room().placeOf(CHAIR);
    fireEvent.click(thumbnail(CHAIR));
    press("Повернути");
    await drag(at(-3, -2.5), {
      ...at(-3, -2.5),
      clientX: at(-3, 0).clientX + WIDTH / 4,
    });
    await browser.point(host(), "pointerleave", {});
    await browser.play(3);
    expect(room().camera!.azimuth).toBeCloseTo(azimuth - Math.PI / 4);
    expect(room().placeOf(CHAIR).turn).toBeCloseTo(place.turn + Math.PI / 4);

    press("Повернути сцену як була");
    await browser.play(3);

    expect(room().camera!.azimuth).toBeCloseTo(azimuth);
    expect(room().camera!.elevation).toBeCloseTo(elevation);
    expect(room().placeOf(CHAIR)).toEqual(place);
  });

  it("only turns under a finger, which may be scrolling the page", async () => {
    await openRendered();
    press("Зупинити рух фонів");
    await browser.play(3);
    const { azimuth, elevation } = room().camera!;
    const place = room().placeOf(CHAIR);
    const start = at(place.x, place.z);
    const touch = { pointerType: "touch" };

    await drag(
      start,
      { clientX: start.clientX - WIDTH / 8, clientY: start.clientY + 200 },
      touch,
    );
    await browser.play(3);
    expect(room().placeOf(CHAIR)).toEqual(place);
    expect(room().camera!.azimuth).toBeCloseTo(azimuth + Math.PI / 8);
    expect(room().camera!.elevation).toBeCloseTo(elevation);
    expect(tagLink()).toBe(`/ua/catalog/${SOFA}`);

    await drag(start, start, touch);
    expect(tagLink()).toBe(`/ua/catalog/${CHAIR}`);
  });

  it("sways by itself until it is stopped, and then rests", async () => {
    await openRendered();
    const { azimuth } = room().camera!;
    await browser.play(2);
    expect(room().camera!.azimuth).not.toBeCloseTo(azimuth, 3);

    press("Зупинити рух фонів");
    await browser.play(1);

    expect(browser.isDrawing()).toBe(false);
    expect(
      screen.getByRole("button", { name: "Увімкнути рух фонів" }),
    ).toBeTruthy();
  });

  it("does all at once for who prefers less motion", async () => {
    await browser.preferStill(true);
    await openRoom();
    await browser.play(0.1);

    expect(room().pictures.at(-1)).toEqual({ look: "render" });
    expect(tagLink()).toBe(`/ua/catalog/${SOFA}`);
    expect(browser.isDrawing()).toBe(false);
    const { azimuth } = room().camera!;
    await browser.point(host(), "pointermove", { clientX: 700 });
    await browser.play(1);
    expect(room().camera!.azimuth).toBe(azimuth);

    press("Повернути");
    expect(room().placeOf(SOFA).turn).toBeCloseTo(Math.PI / 4);

    const floor = at(-3, -2.5);
    await drag(floor, { ...floor, clientX: floor.clientX + WIDTH / 4 });
    await browser.play(0.01);
    expect(room().camera!.azimuth).toBeCloseTo(azimuth - Math.PI / 4);
  });

  it.each([
    [
      "there is no WebGL",
      () => {
        FakeSceneStage.isSupported = false;
      },
    ],
    [
      "a model does not come",
      () => {
        // The other files may have been read by the tests before.
        fetchMock.mockRejectedValue(new Error("offline"));
      },
    ],
  ])("is a picture with links to its models when %s", async (name, breakIt) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    breakIt();
    if (name === "a model does not come") await forgetModels();

    const { container } = await openRoom();

    const row = within(
      screen.getByRole("list", { name: "Моделі в цій сцені" }),
    ).getAllByRole("link");
    expect(row.map((link) => link.getAttribute("href"))).toEqual(
      LIVING_ROOM.pieces.map(({ slug }) => `/ua/catalog/${slug}`),
    );
    expect(container.querySelector('img[src*="living.webp"]')).toBeTruthy();
    expect(container.querySelector("canvas")).toBeNull();
    expect(screen.queryByRole("button", { hidden: true })).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });

  it("goes back to the picture when the browser takes WebGL away", async () => {
    await openRendered();
    const stage = room();

    fireEvent(stage.canvas, new Event("webglcontextlost"));

    expect(stage.isDisposed).toBe(true);
    expect(tagLink()).toBeNull();
    expect(screen.getByRole("link", { name: `Модель ${SOFA}` })).toBeTruthy();
  });

  it("leaves nothing behind", async () => {
    const { unmount } = await openRendered();
    const stage = room();

    unmount();

    expect(stage.isDisposed).toBe(true);
    expect(browser.isDrawing()).toBe(false);
  });
});

/** The last sixteen files are kept: others push the room's out. */
async function forgetModels() {
  const { loadModel } = await import("@/src/business/utils/stage/loadModel");
  fetchMock.mockImplementation(async () => new Response(gltfFile("other")));
  for (let index = 0; index < 16; index += 1)
    await loadModel(`/other-${index}.glb`);
  fetchMock.mockRejectedValue(new Error("offline"));
}
