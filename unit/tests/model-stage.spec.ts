import { CoverStage } from "@/src/business/utils/stage/coverStage";
import { LiveStage } from "@/src/business/utils/stage/liveStage";
import { loadModel } from "@/src/business/utils/stage/loadModel";
import {
  HOME_VIEW,
  type StageRuler,
} from "@/src/business/utils/stage/modelStage";
import { placeRulers } from "@/src/business/utils/stage/placeRulers";
import { Group } from "three";
import { vi } from "vitest";
import { afterEach, beforeEach, describe, expect, it } from "../fixtures";
import { type LiveBrowser, installLiveBrowser } from "../mocks/live-browser";
import { FakeModelStage, gltfFile } from "../mocks/model-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));

const FULL_TURN = Math.PI * 2;

const model = (name: string) => Object.assign(new Group(), { name });

describe("reading a model's file", () => {
  let fetchMock: ReturnType<typeof vi.fn<(url: string) => Promise<Response>>>;

  beforeEach(() => {
    fetchMock = vi.fn(async () => new Response(gltfFile("sofa")));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it("asks for a file once, however many places show it", async () => {
    const [card, page] = await Promise.all([
      loadModel("/once.glb"),
      loadModel("/once.glb"),
    ]);

    expect(card.name).toBe("sofa");
    expect(page).toBe(card);
    expect(await loadModel("/once.glb")).toBe(card);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("asks again for one that did not come", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 404 }))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(loadModel("/late.glb")).rejects.toThrow("/late.glb: 404");
    await expect(loadModel("/late.glb")).rejects.toThrow("Failed to fetch");

    expect((await loadModel("/late.glb")).name).toBe("sofa");
  });

  it("keeps the sixteen that were shown last", async () => {
    const url = (index: number) => `/kept-${index}.glb`;
    for (let index = 1; index <= 16; index += 1) await loadModel(url(index));
    // The first is looked at again, so the second is now the oldest.
    await loadModel(url(1));
    await loadModel(url(17));
    fetchMock.mockClear();

    await loadModel(url(1));
    expect(fetchMock).not.toHaveBeenCalled();
    await loadModel(url(2));
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/kept-2.glb");
  });
});

describe("the rulers of a model", () => {
  /** A box of 400 × 300 px with the lines and labels of the viewer. */
  function rulersBox(labelWidth = 50) {
    const box = document.createElement("div");
    box.innerHTML = `<svg>${["width", "depth", "height"]
      .map((side) => `<line data-side="${side}" />`)
      .join("")}</svg>
      <span data-side="width"></span><span data-side="height"></span>`;
    const sizes = { clientWidth: 400, clientHeight: 300 };
    for (const [name, value] of Object.entries(sizes))
      Object.defineProperty(box, name, { value });
    for (const label of box.querySelectorAll("span"))
      Object.defineProperty(label, "offsetWidth", { value: labelWidth });
    return box;
  }

  const labelAt = (box: Element, side: string) =>
    box
      .querySelector<HTMLElement>(`span[data-side="${side}"]`)!
      .style.transform.match(/translate\((-?[\d.]+)px, (-?[\d.]+)px\)/)!
      .slice(1)
      .map(Number);

  it("lie along the model, with their labels on the far side", () => {
    const box = rulersBox();
    const rulers: StageRuler[] = [
      { side: "width", from: { x: 100, y: 250 }, to: { x: 300, y: 250 } },
      // This one has no label here.
      { side: "depth", from: { x: 1, y: 2 }, to: { x: 3, y: 4 } },
      { side: "height", from: { x: 340, y: 250 }, to: { x: 340, y: 50 } },
    ];

    placeRulers(box, rulers);

    const line = box.querySelector('line[data-side="width"]')!;
    expect(
      ["x1", "y1", "x2", "y2"].map((name) => line.getAttribute(name)),
    ).toEqual(["100.0", "250.0", "300.0", "250.0"]);
    // Below the ruler under the model, and right of the one beside it.
    expect(labelAt(box, "width")).toEqual([200, 268]);
    expect(labelAt(box, "height")).toEqual([358, 150]);
  });

  it("keep their labels inside the box", () => {
    const box = rulersBox();

    placeRulers(box, [
      { side: "width", from: { x: 0, y: 150 }, to: { x: 10, y: 150 } },
      { side: "height", from: { x: 395, y: 250 }, to: { x: 395, y: 50 } },
    ]);

    // Half of the label's 50 px and 4 px of air.
    expect(labelAt(box, "width")[0]).toBe(29);
    expect(labelAt(box, "height")[0]).toBe(371);
  });
});

describe("the 3D stages", () => {
  let browser: LiveBrowser;
  let host: HTMLElement;

  beforeEach(() => {
    browser = installLiveBrowser();
    host = document.createElement("div");
    document.body.append(host);
  });

  afterEach(() => {
    FakeModelStage.reset();
    host.remove();
    browser.remove();
  });

  describe("of the viewer", () => {
    const onLost = vi.fn();
    const onDraw = vi.fn();

    async function openStage() {
      const live = new LiveStage(host, { onLost, onDraw });
      live.show(model("sofa"));
      await browser.show(host);
      await browser.play(0.1);
      return { live, stage: FakeModelStage.last };
    }

    beforeEach(() => {
      onLost.mockClear();
      onDraw.mockClear();
    });

    it("shows the model from its first side and then rests", async () => {
      const { live, stage } = await openStage();

      expect(host.querySelector("canvas")).toBe(stage.canvas);
      expect(stage.shown).toEqual(["sofa"]);
      expect(stage.view).toEqual(HOME_VIEW);
      expect(stage.sizes).toEqual([[800, 600, 1]]);
      expect(live.size.width).toBe(2.53);
      // Whoever draws the rulers hears of every frame.
      expect(onDraw).toHaveBeenLastCalledWith(stage.rulers(), HOME_VIEW);
      expect(browser.isDrawing()).toBe(false);
    });

    it("comes smoothly where it is sent, and no further than it may", async () => {
      const { live, stage } = await openStage();

      live.move({ azimuth: 1, elevation: 5, zoom: 100 });
      await browser.play(0.1);
      expect(stage.view.azimuth).toBeGreaterThan(HOME_VIEW.azimuth);
      expect(stage.view.azimuth).toBeLessThan(HOME_VIEW.azimuth + 1);

      await browser.play(3);
      expect(stage.view).toEqual({
        azimuth: HOME_VIEW.azimuth + 1,
        elevation: 1.45,
        zoom: 2.6,
      });
      expect(browser.isDrawing()).toBe(false);

      live.move({ elevation: -5, zoom: 0.001 });
      await browser.play(3);
      expect(stage.view.elevation).toBe(0.04);
      expect(stage.view.zoom).toBe(0.6);
    });

    it("turns half round under a drag across it, and only under one", async () => {
      const { stage } = await openStage();

      await browser.point(host, "pointermove", { clientX: 700 });
      await browser.point(host, "pointerdown", { button: 2, clientX: 0 });
      await browser.point(host, "pointermove", { clientX: 700 });
      await browser.play(1);
      expect(stage.view).toEqual(HOME_VIEW);

      await browser.point(host, "pointerdown", { clientX: 600, clientY: 100 });
      await browser.point(host, "pointermove", { clientX: 200, clientY: 100 });
      // Another finger has no say.
      await browser.point(host, "pointermove", { pointerId: 7, clientX: 799 });
      await browser.play(3);
      expect(stage.view.azimuth).toBeCloseTo(HOME_VIEW.azimuth + Math.PI / 2);

      await browser.point(host, "pointerup", { clientX: 200 });
      await browser.point(host, "pointermove", { clientX: 700 });
      await browser.play(3);
      expect(stage.view.azimuth).toBeCloseTo(HOME_VIEW.azimuth + Math.PI / 2);
      expect(browser.isDrawing()).toBe(false);
    });

    it("turns by itself in 48 seconds, but not in the reader's hand", async () => {
      const { live, stage } = await openStage();

      live.setTurning(true);
      await browser.play(12);
      expect(stage.view.azimuth - HOME_VIEW.azimuth).toBeCloseTo(
        FULL_TURN / 4,
        1,
      );

      await browser.point(host, "pointerdown", { clientX: 100 });
      await browser.play(2);
      const { azimuth } = stage.view;
      await browser.play(2);
      expect(stage.view.azimuth).toBe(azimuth);

      await browser.point(host, "pointerup", { clientX: 100 });
      live.setTurning(false);
      await browser.play(1);
      expect(browser.isDrawing()).toBe(false);
    });

    it("goes back to its first side the short way", async () => {
      const { live, stage } = await openStage();
      live.move({ azimuth: 2 * FULL_TURN - 0.5, elevation: 0.4, zoom: 2 });
      await browser.play(5);

      live.reset();
      await browser.play(3);

      expect(stage.view).toEqual({
        ...HOME_VIEW,
        azimuth: HOME_VIEW.azimuth + 2 * FULL_TURN,
      });
    });

    it("takes a new look on from the left, or at once for who prefers calm", async () => {
      const { live, stage } = await openStage();

      live.setLook("clay");
      await browser.play(0.35);
      const [left, right, divider] = stage.looks.at(-1)!;
      expect([left, right]).toEqual(["clay", "render"]);
      expect(divider).toBeGreaterThan(0.2);
      expect(divider).toBeLessThan(0.8);
      await browser.play(0.6);
      expect(stage.looks.at(-1)).toEqual(["clay", "clay", 1]);
      expect(browser.isDrawing()).toBe(false);

      live.setLook("wire", true);
      expect(stage.looks.at(-1)).toEqual(["wire", "wire", 1]);
    });

    it("draws nothing while it is off the screen", async () => {
      const { live, stage } = await openStage();
      live.setTurning(true);
      await browser.play(0.5);
      expect(browser.isDrawing()).toBe(true);

      await browser.hide(host);
      await browser.play(0.1);
      const { frames } = stage;
      await browser.play(1);

      expect(stage.frames).toBe(frames);
      expect(host.hasAttribute("data-offscreen")).toBe(true);
    });

    it("follows the size of its place", async () => {
      const { stage } = await openStage();
      vi.stubGlobal("devicePixelRatio", 3);

      await browser.resize(300, 200);
      // As when its tab is closed: nothing to fit into.
      await browser.resize(0, 0);

      // Three times as sharp would cost more than anyone sees.
      expect(stage.sizes.at(-1)).toEqual([300, 200, 2]);
    });

    it("spares no work, but draws a huge screen less sharp", async () => {
      const { stage } = await openStage();
      expect(stage.isFrugal).toBe(false);
      expect(stage.sizes.at(-1)).toEqual([800, 600, 1]);

      await browser.resize(4000, 3600);

      expect(stage.sizes.at(-1)).toEqual([4000, 3600, 0.5]);
    });

    it("says when the browser takes WebGL away", async () => {
      const { stage } = await openStage();

      stage.canvas.dispatchEvent(new Event("webglcontextlost"));

      expect(onLost).toHaveBeenCalledOnce();
    });

    it("leaves nothing behind", async () => {
      const { live, stage } = await openStage();
      live.setTurning(true);

      live.destroy();
      const { frames } = stage;
      await browser.point(host, "pointerdown", { clientX: 0 });
      await browser.resize(300, 200);
      await browser.play(1);

      expect(host.querySelector("canvas")).toBeNull();
      expect(stage.isDisposed).toBe(true);
      expect(stage.frames).toBe(frames);
      expect(browser.isDrawing()).toBe(false);
    });
  });

  describe("of a card", () => {
    /** Full turns away from how the cover has the model. */
    const turned = () =>
      (FakeModelStage.last.view.azimuth - HOME_VIEW.azimuth) / FULL_TURN;

    it("follows the pointer and gives the picture its place back", async () => {
      const cover = new CoverStage(host, model("lamp"));
      await browser.show(host);
      expect(FakeModelStage.last.shown).toEqual(["lamp"]);
      expect(host.hasAttribute("data-live")).toBe(true);
      expect(host.querySelector("canvas")).toBeTruthy();

      cover.turn(0.25);
      await browser.play(2);
      expect(turned()).toBeCloseTo(-0.25);
      expect(browser.isDrawing()).toBe(false);

      cover.leave();
      await browser.play(0.1);
      // It turns back in sight, not all at once.
      expect(host.hasAttribute("data-live")).toBe(true);
      await browser.play(2);
      expect(turned()).toBeCloseTo(0);
      expect(host.hasAttribute("data-live")).toBe(false);
      expect(host.querySelector("canvas")).toBeNull();
    });

    it("ends on the nearest full turn", async () => {
      const cover = new CoverStage(host, model("lamp"));
      await browser.show(host);
      cover.turn(0.8);
      await browser.play(2);

      cover.leave();
      await browser.play(2);

      expect(turned()).toBeCloseTo(-1);
    });

    it("shares one canvas with the other cards", async () => {
      const other = document.createElement("div");
      const first = new CoverStage(host, model("lamp"));
      const canvas = host.querySelector("canvas");

      new CoverStage(other, model("chair"));

      expect(FakeModelStage.made).toHaveLength(1);
      expect(other.querySelector("canvas")).toBe(canvas);
      expect(host.hasAttribute("data-live")).toBe(false);
      // The first one was already sent away: it has nothing left to close.
      first.close();
      expect(other.hasAttribute("data-live")).toBe(true);
      expect(other.querySelector("canvas")).toBe(canvas);
    });

    it("makes a new canvas when the browser took the last one", () => {
      new CoverStage(host, model("lamp"));

      FakeModelStage.last.canvas.dispatchEvent(new Event("webglcontextlost"));
      expect(host.hasAttribute("data-live")).toBe(false);
      expect(host.querySelector("canvas")).toBeNull();

      new CoverStage(host, model("lamp"));
      expect(FakeModelStage.made).toHaveLength(2);
      expect(host.querySelector("canvas")).toBe(FakeModelStage.last.canvas);
    });
  });
});
