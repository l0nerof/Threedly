import ua from "@/messages/ua.json";
import ClayWorkshop from "@/src/business/components/ClayWorkshop";
import HeroStage from "@/src/business/components/Hero/HeroStage";
import Landings from "@/src/business/components/Landings";
import { CATEGORY_CLAYS } from "@/src/business/constants/clay";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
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
} from "../fixtures";
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";
import { FakeTurntable } from "../mocks/turntable";

vi.mock("@/src/business/utils/clay/turntable", async () => ({
  Turntable: (await import("../mocks/turntable")).FakeTurntable,
}));

let browser: ClayBrowser;

beforeEach(() => {
  browser = installClayBrowser();
  FakeTurntable.reset();
});

afterEach(() => browser.remove());

function show(ui: ReactNode) {
  return render(
    <NextIntlClientProvider locale="ua" messages={ua}>
      {ui}
    </NextIntlClientProvider>,
  );
}

const stageCategories = [
  { slug: "sofas", label: "Дивани", count: "14 моделей" },
  { slug: "tables", label: "Столи", count: "9 моделей" },
].map((category) => ({ ...category, clay: CATEGORY_CLAYS[category.slug]! }));

const pauseButton = () =>
  screen.getByRole("button", { name: "Анімація з глини" });

/** How far from the left JavaScript has put it (px). */
const leftOf = ({ style }: HTMLElement) =>
  Number(style.transform.match(/translate3d\((-?[\d.]+)px/)?.[1]);

/** Where everything that JavaScript moves is right now. */
function transforms(container: Element) {
  return [...container.querySelectorAll<HTMLElement>("[style*=transform]")].map(
    ({ style }) => style.transform,
  );
}

/** The code of the live figure loads only when it is needed. */
const settle = () => act(() => vi.dynamicImportSettled());

async function scrollTo(area: Element) {
  await browser.show(area);
  await settle();
}

async function showStage() {
  const { container, unmount } = show(
    <HeroStage categories={stageCategories} />,
  );
  await scrollTo(container);
  const canvas = container.querySelector("canvas");
  const [turntable] = FakeTurntable.made;

  return { canvas, container, host: canvas?.parentElement, turntable, unmount };
}

describe("the hero's stage", () => {
  it("shows the picked category's figure and leads to its models", async () => {
    const { turntable } = await showStage();
    const sofas = screen.getByRole("button", { name: /Дивани/ });
    const tables = screen.getByRole("button", { name: /Столи/ });
    expect(sofas.getAttribute("aria-pressed")).toBe("true");
    expect(turntable.shown).toEqual(["sofa #d24e3e"]);

    fireEvent.click(tables);

    expect(tables.getAttribute("aria-pressed")).toBe("true");
    expect(sofas.getAttribute("aria-pressed")).toBe("false");
    expect(turntable.shown.at(-1)).toBe("nested-tables #eab532");
    // The clay gives under it.
    expect(browser.animations).toHaveLength(1);
    expect(
      screen
        .getByRole("link", { name: "Столи в каталозі" })
        .getAttribute("href"),
    ).toBe("/ua/catalog?category=tables");
  });

  it("moulds its figures of light clay in the dark theme", async () => {
    const { container } = show(
      <ThemeProvider defaultTheme="dark">
        <HeroStage categories={stageCategories} />
      </ThemeProvider>,
    );
    await scrollTo(container);

    expect(FakeTurntable.made[0].shown).toEqual(["sofa #f1e7ce"]);
  });

  it("keeps the figure a picture until it is seen", async () => {
    const { container } = show(<HeroStage categories={stageCategories} />);
    await settle();
    const picture = container.querySelector('img[src*="sofa.webp"]')!;
    expect(FakeTurntable.made).toHaveLength(0);
    expect(picture.closest(".invisible")).toBeNull();

    await scrollTo(container);

    expect(FakeTurntable.made).toHaveLength(1);
    expect(container.querySelector("canvas")).toBeTruthy();
    expect(picture.closest(".invisible")).toBeTruthy();
  });

  it("goes back to the picture when the browser takes WebGL away", async () => {
    const { canvas, container, turntable } = await showStage();

    fireEvent(canvas!, new Event("webglcontextlost"));

    expect(container.querySelector("canvas")).toBeNull();
    expect(container.querySelector(".invisible")).toBeNull();
    expect(turntable.isDisposed).toBe(true);
  });

  it("stays a picture without WebGL", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    FakeTurntable.isSupported = false;

    const { container, canvas } = await showStage();

    expect(canvas).toBeNull();
    expect(container.querySelector(".invisible")).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });

  it("stops all of its clay with one button, and goes on with the same", async () => {
    const { container, turntable } = await showStage();
    await browser.play(1);
    expect(pauseButton().getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(pauseButton());
    expect(pauseButton().getAttribute("aria-pressed")).toBe("false");
    expect(pauseButton().title).toBe("Увімкнути анімацію");
    // CSS holds the clay's breath by this mark.
    expect(container.querySelector("[data-paused]")).toBeTruthy();
    // The turntable coasts to a stop.
    await browser.play(6);
    expect(browser.isDrawing()).toBe(false);
    const stopped = transforms(container);
    const { angle } = turntable;

    fireEvent.click(pauseButton());
    await browser.play(1);
    expect(container.querySelector("[data-paused]")).toBeNull();
    expect(turntable.angle).toBeGreaterThan(angle);
    expect(transforms(container)).not.toEqual(stopped);
  });

  it("changes the figure without a hop while it is stopped", async () => {
    const { turntable } = await showStage();
    await browser.play(2);
    fireEvent.click(pauseButton());
    await browser.play(6);
    expect(turntable.angle).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /Столи/ }));
    await browser.play(0.1);

    expect(turntable.shown.at(-1)).toBe("nested-tables #eab532");
    expect(turntable.frames.at(-1)).toEqual({ angle: 0, squash: 0 });
    expect(browser.animations).toEqual([]);
  });

  it("draws nothing while it is off the screen", async () => {
    const { container, unmount } = await showStage();
    await browser.play(1);
    expect(browser.isDrawing()).toBe(true);

    await browser.hide(container);
    await browser.play(0.1);
    expect(browser.isDrawing()).toBe(false);
    expect(container.querySelector("[data-offscreen]")).toBeTruthy();

    await browser.show(container);
    expect(browser.isDrawing()).toBe(true);
    expect(container.querySelector("[data-offscreen]")).toBeNull();

    unmount();
    expect(browser.isDrawing()).toBe(false);
  });

  it("stands still for a reader who prefers that, even if they say so later", async () => {
    const { container } = await showStage();
    await browser.play(0.5);

    await browser.preferStill(true);

    expect(container.querySelector("canvas")).toBeNull();
    expect(container.querySelector(".invisible")).toBeNull();
    expect(browser.isDrawing()).toBe(false);
    // Every pebble is out and in its place all the same.
    const pebbles = [
      ...container.querySelectorAll<HTMLElement>("[data-shape]"),
    ];
    expect(pebbles.every(({ hidden }) => !hidden)).toBe(true);
    expect(Math.min(...pebbles.map(leftOf))).toBeLessThan(0);
    expect(Math.max(...pebbles.map(leftOf))).toBeGreaterThan(680);
    fireEvent.click(screen.getByRole("button", { name: /Столи/ }));
    expect(browser.animations).toEqual([]);
  });

  it("leans to a mouse, but not to a finger that scrolls the page", async () => {
    const { container } = await showStage();
    const clay = container.querySelector<HTMLElement>(".clay-mass")!;

    await browser.point(clay, "pointermove", {
      clientX: 700,
      clientY: 300,
      pointerType: "touch",
    });
    await browser.play(1);
    expect(leftOf(clay)).toBeCloseTo(0);

    await browser.point(clay, "pointermove", { clientX: 700, clientY: 300 });
    await browser.play(1);
    expect(leftOf(clay)).toBeGreaterThan(5);
  });

  it("turns under a sideways drag and flies on when let go", async () => {
    const { host, turntable } = await showStage();
    fireEvent.click(pauseButton());
    await browser.play(6);
    const start = turntable.angle;

    await browser.point(host!, "pointerdown", { clientX: 100, at: 0 });
    // Half a turn across the whole stage, which is 800 px wide.
    await browser.point(host!, "pointermove", { clientX: 500, at: 200 });
    await browser.play(0.1);
    expect(turntable.angle - start).toBeCloseTo(Math.PI / 2);

    await browser.point(host!, "pointerup", { clientX: 500, at: 210 });
    await browser.play(0.5);
    expect(turntable.angle - start).toBeGreaterThan(Math.PI / 2 + 0.5);
    await browser.play(8);
    expect(browser.isDrawing()).toBe(false);
  });

  it("stays as it is when it was held still before it is let go", async () => {
    const { host, turntable } = await showStage();
    fireEvent.click(pauseButton());
    await browser.point(host!, "pointerdown", { clientX: 100, at: 0 });
    await browser.point(host!, "pointermove", { clientX: 300, at: 100 });
    await browser.play(0.1);
    const { angle } = turntable;

    await browser.point(host!, "pointerup", { clientX: 300, at: 400 });
    await browser.play(0.5);

    expect(turntable.angle).toBe(angle);
  });
});

describe("the creators' workshop", () => {
  const pebbles = (container: Element) => [
    ...container.querySelectorAll<HTMLElement>("[data-shape]"),
  ];
  const moulded = (container: Element) =>
    container.querySelectorAll("[data-form]").length;

  it("rains in when seen, builds a figure and stops on demand", async () => {
    const { container } = show(<ClayWorkshop />);
    expect(browser.isDrawing()).toBe(false);
    expect(moulded(container)).toBe(0);

    await browser.show(container);
    await browser.play(6);
    expect(moulded(container)).toBeGreaterThan(0);

    fireEvent.click(pauseButton());
    await browser.play(0.1);
    const stopped = transforms(container);
    expect(browser.isDrawing()).toBe(false);
    fireEvent.click(pauseButton());
    await browser.play(0.5);
    expect(transforms(container)).not.toEqual(stopped);
  });

  it("is a finished figure for a reader who prefers no motion", async () => {
    await browser.preferStill(true);
    const { container } = show(<ClayWorkshop />);
    await browser.show(container);

    expect(moulded(container)).toBeGreaterThan(0);
    expect(pebbles(container).every(({ hidden }) => !hidden)).toBe(true);
    expect(browser.isDrawing()).toBe(false);
  });

  it("goes on from the finished figure in a box of a new size", async () => {
    const { container } = show(<ClayWorkshop />);
    await browser.show(container);
    await browser.play(0.5);
    expect(moulded(container)).toBe(0);

    await browser.resize(320, 216);

    expect(moulded(container)).toBeGreaterThan(0);
    expect(browser.isDrawing()).toBe(true);
  });
});

describe("landings", () => {
  const TOPS = { first: 100, second: 2000, third: 2000 };

  function showItems() {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function (this: Element) {
        return new DOMRect(
          0,
          TOPS[this.id as keyof typeof TOPS] ?? 0,
          100,
          100,
        );
      },
    );
    return show(
      <Landings>
        {Object.keys(TOPS).map((id) => (
          <p key={id} id={id} data-land />
        ))}
      </Landings>,
    );
  }
  const landings = () =>
    browser.animations.map(({ delay, state, target }) => [
      target.id,
      state,
      delay,
    ]);

  it("wait for an item to come into view, one after another", async () => {
    const { container, unmount } = showItems();
    // What is on the first screen stays where it is.
    expect(landings()).toEqual([
      ["second", "paused", 0],
      ["third", "paused", 0],
    ]);

    await browser.show(container);
    expect(landings()).toEqual([
      ["second", "running", 0],
      ["third", "running", 55],
    ]);

    unmount();
    expect(landings().map(([, state]) => state)).toEqual([
      "cancelled",
      "cancelled",
    ]);
  });

  it("leave the page alone for a reader who prefers no motion", async () => {
    await browser.preferStill(true);
    showItems();
    expect(landings()).toEqual([]);
  });
});
