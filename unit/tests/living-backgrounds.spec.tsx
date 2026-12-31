import ua from "@/messages/ua.json";
import TrackSheet from "@/src/app/[locale]/(main-pages)/profile/library/components/TrackSheet";
import BoundingBox from "@/src/business/components/BoundingBox";
import DotField from "@/src/business/components/DotField";
import HopTrack from "@/src/business/components/HopTrack";
import LimitCubes, { CubeSlot } from "@/src/business/components/LimitCubes";
import MotionButton from "@/src/business/components/MotionButton";
import RenderRegion from "@/src/business/components/RenderRegion";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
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

let browser: LiveBrowser;

beforeEach(() => {
  browser = installLiveBrowser();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  browser.remove();
});

const onPage = (ui: ReactNode) => (
  <ThemeProvider attribute="class" defaultTheme="light">
    <NextIntlClientProvider locale="ua" messages={ua}>
      {ui}
    </NextIntlClientProvider>
  </ThemeProvider>
);

const show = (ui: ReactNode) => render(onPage(ui));

const button = (name: string) => screen.getByRole("button", { name });

describe("the switch for all that moves by itself", () => {
  it("is one for the whole site, and is remembered", async () => {
    const { unmount } = show(
      <>
        <MotionButton />
        <MotionButton />
      </>,
    );
    fireEvent.click(
      screen.getAllByRole("button", { name: "Зупинити рух фонів" })[0],
    );
    expect(
      screen.getAllByRole("button", { name: "Увімкнути рух фонів" }),
    ).toHaveLength(2);
    unmount();

    show(<MotionButton />);
    fireEvent.click(button("Увімкнути рух фонів"));

    expect(button("Зупинити рух фонів")).toBeTruthy();
  });

  it("works for the visit where nothing can be stored", () => {
    for (const method of ["getItem", "setItem", "removeItem"] as const)
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new DOMException("denied", "SecurityError");
      });
    show(<MotionButton />);

    fireEvent.click(button("Зупинити рух фонів"));
    expect(button("Увімкнути рух фонів")).toBeTruthy();

    fireEvent.click(button("Увімкнути рух фонів"));
    expect(button("Зупинити рух фонів")).toBeTruthy();
  });
});

describe.each<[string, ReactNode]>([
  [
    "cubes of a limit",
    <LimitCubes key="cubes">
      <CubeSlot count={5} />
    </LimitCubes>,
  ],
  ["dots of a node editor", <DotField key="dots" />],
  ["a cube that hops", <HopTrack key="hops" hops={3} />],
  ["the box of what is not there", <BoundingBox key="box" />],
  ["the tracks of a library", <TrackSheet key="tracks">{null}</TrackSheet>],
  [
    "a region that is rendered",
    <RenderRegion key="region" scene="all" sizes="100vw" isRoaming />,
  ],
])("a background with %s", (_, background) => {
  async function open() {
    const result = show(
      <>
        {background}
        <MotionButton />
      </>,
    );
    await browser.show(result.container);
    await browser.play(0.2);
    return result;
  }

  it("moves until it is stopped", async () => {
    await open();
    await browser.play(3);
    expect(browser.isDrawing()).toBe(true);

    fireEvent.click(
      screen.getAllByRole("button", { name: "Зупинити рух фонів" })[0],
    );
    await browser.play(3);

    expect(browser.isDrawing()).toBe(false);
  });

  it("rests while it is off the screen", async () => {
    const { container } = await open();

    await browser.hide(container);
    await browser.play(0.1);
    expect(browser.isDrawing()).toBe(false);

    await browser.show(container);
    expect(browser.isDrawing()).toBe(true);
  });

  it("stands still for who prefers less motion", async () => {
    await browser.preferStill(true);
    await open();
    await browser.play(3);

    expect(browser.isDrawing()).toBe(false);
  });

  it("leaves nothing behind", async () => {
    const { unmount } = await open();

    unmount();

    expect(browser.isDrawing()).toBe(false);
  });
});

describe("the tracks of a library", () => {
  /** Names of 200 px on the left, and 900 px for the keys. */
  async function open(downloaded = 5) {
    const tracks = (current: string) => (
      <TrackSheet>
        <div role="tablist">
          {Object.entries({ downloaded, saved: 2 }).map(([name, count]) => (
            <button
              key={name}
              role="tab"
              aria-selected={name === current}
              data-keys={count}
            />
          ))}
        </div>
      </TrackSheet>
    );
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function (this: Element) {
        return this.matches("[data-ruler]")
          ? new DOMRect(300, 0, 900, 40)
          : new DOMRect(100, 0, 1100, 172);
      },
    );
    const { container, rerender } = show(tracks("downloaded"));
    await browser.show(container);
    await browser.play(0.1);
    const playhead = container.querySelector<HTMLElement>("[data-head]")!;

    return {
      openSaved: () => act(async () => rerender(onPage(tracks("saved")))),
      numbers: () =>
        [...container.querySelectorAll("[data-ruler] > *")].map(
          (number) => number.textContent,
        ),
      /** The number that the playhead shows, and how far to the right it is. */
      at: () => [playhead.textContent, playhead.style.transform],
      point: (type: string, init: PointerEventInit) =>
        browser.point(screen.getAllByRole("tab")[0], type, init),
    };
  }

  it("have a ruler as long as the longest of them", async () => {
    const { numbers } = await open();
    expect(numbers()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
    cleanup();

    const { numbers: ofMany } = await open(240);
    const [first, second, ...rest] = ofMany();
    expect([first, second, rest.at(-1)]).toEqual(["10", "20", "240"]);
  });

  it("let the pointer lead the playhead, but not over their names", async () => {
    const { at, point } = await open();

    await point("pointermove", { clientX: 300 + 300, clientY: 60 });
    await browser.play(2);
    expect(at()).toEqual(["3", "translateX(500.0px)"]);
    expect(browser.isDrawing()).toBe(false);

    await point("pointermove", { clientX: 150, clientY: 60 });
    await browser.play(0.8);
    expect(at()[0]).toMatch(/^3[.,]6$/);
  });

  it("have nothing to do with a finger that scrolls the page", async () => {
    const { at, point } = await open();

    await point("pointermove", { clientX: 600, pointerType: "touch" });
    await browser.play(1);

    expect(at()[0]).toMatch(/^0[.,]8$/);
  });

  it("show how much the open tab has while nothing may move", async () => {
    await browser.preferStill(true);
    const { at, openSaved } = await open();
    expect(at()).toEqual(["5", "translateX(700.0px)"]);

    await openSaved();
    await browser.play(0.1);

    expect(at()).toEqual(["2", "translateX(400.0px)"]);
  });
});

describe("the region of a picture", () => {
  /** A picture of 800 × 600 px with a region of 200 × 100 px. */
  async function open(isRoaming = false) {
    const { container } = show(
      <div data-region-track>
        <RenderRegion
          scene="all"
          sizes="100vw"
          restX={0.25}
          isRoaming={isRoaming}
        />
        <a href="#over">Напис поверх картинки</a>
      </div>,
    );
    const root = container.querySelector<HTMLElement>("[aria-hidden]")!;
    const frame = root.lastElementChild as HTMLElement;
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 800, 600),
    );
    Object.defineProperties(frame, {
      offsetWidth: { value: 200 },
      offsetHeight: { value: 100 },
    });
    await browser.show(container);
    await browser.resize(800, 600);

    return {
      /** Its left and top edges (px). */
      corner: () =>
        frame.style.transform
          .match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/)!
          .slice(1)
          .map(Number),
      clip: () =>
        root
          .querySelector("img")!
          .parentElement!.style.getPropertyValue("clip-path"),
      point: (type: string, init: PointerEventInit) =>
        browser.point(
          type === "pointerleave"
            ? container.querySelector("[data-region-track]")!
            : screen.getByRole("link"),
          type,
          init,
        ),
    };
  }

  it("is where it was put, and shows only that much of the picture", async () => {
    const { clip, corner } = await open();

    expect(corner()).toEqual([100, 250]);
    expect(clip()).toBe("inset(250.0px 500.0px 250.0px 100.0px)");
  });

  it("goes after the pointer over the whole banner, and back home", async () => {
    const { clip, corner, point } = await open();

    await point("pointermove", { clientX: 600, clientY: 200 });
    await browser.play(3);
    expect(corner()).toEqual([500, 150]);
    expect(clip()).toBe("inset(150.0px 100.0px 350.0px 500.0px)");

    // As far as the picture goes, and no further.
    await point("pointermove", { clientX: 795, clientY: 2 });
    await browser.play(3);
    expect(corner()).toEqual([600, 0]);

    await point("pointerleave", {});
    await browser.play(3);
    expect(corner()).toEqual([100, 250]);
    expect(browser.isDrawing()).toBe(false);
  });

  it("has nothing to do with a finger that scrolls the page", async () => {
    const { corner, point } = await open();

    await point("pointermove", {
      clientX: 600,
      clientY: 200,
      pointerType: "touch",
    });
    await browser.play(2);

    expect(corner()).toEqual([100, 250]);
  });

  it("goes around by itself while nobody leads it", async () => {
    const { corner, point } = await open(true);
    await browser.play(5);
    expect(corner()[0]).toBeGreaterThan(200);

    await point("pointermove", { clientX: 200, clientY: 300 });
    await browser.play(3);
    expect(corner()).toEqual([100, 250]);
    await browser.play(3);
    expect(corner()).toEqual([100, 250]);

    await point("pointerleave", {});
    await browser.play(5);
    expect(corner()).not.toEqual([100, 250]);
  });
});
