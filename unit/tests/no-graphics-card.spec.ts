import { LiveScene } from "@/src/business/utils/scene/liveScene";
import { CoverStage } from "@/src/business/utils/stage/coverStage";
import { hasGraphicsCard } from "@/src/business/utils/stage/graphics";
import { LiveStage } from "@/src/business/utils/stage/liveStage";
import { HOME_VIEW } from "@/src/business/utils/stage/modelStage";
import { Group } from "three";
import { vi } from "vitest";
import { afterEach, beforeEach, describe, expect, it } from "../fixtures";
import { type LiveBrowser, installLiveBrowser } from "../mocks/live-browser";
import { FakeModelStage } from "../mocks/model-stage";
import { FakeSceneStage } from "../mocks/scene-stage";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));
vi.mock("@/src/business/utils/scene/sceneStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  SceneStage: (await import("../mocks/scene-stage")).FakeSceneStage,
}));

describe("in a browser without a graphics card", () => {
  let browser: LiveBrowser;
  let host: HTMLElement;

  /** One frame, which takes as long as on a slow computer. */
  const drawOnce = () => browser.play(0.4, 400);

  beforeEach(() => {
    browser = installLiveBrowser({ hasCard: false });
    host = document.createElement("div");
    document.body.append(host);
  });

  afterEach(() => {
    FakeModelStage.reset();
    FakeSceneStage.reset();
    host.remove();
    browser.remove();
  });

  it("asks about the card once in a visit", () => {
    hasGraphicsCard();
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockClear();

    expect(hasGraphicsCard()).toBe(false);

    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  });

  it("shows a model with less work, on fewer pixels of a big screen", async () => {
    const live = new LiveStage(host, { onLost: vi.fn() });

    expect(FakeModelStage.last.isFrugal).toBe(true);
    expect(FakeModelStage.last.sizes.at(-1)).toEqual([800, 600, 1]);
    await browser.resize(2800, 1000);
    expect(FakeModelStage.last.sizes.at(-1)).toEqual([2800, 1000, 0.5]);
    live.destroy();
  });

  it("spares work on the cover of a card too", () => {
    const cover = new CoverStage(host, new Group());

    expect(FakeModelStage.last.isFrugal).toBe(true);
    cover.close();
  });

  it("has a model turned and in its new look in one frame", async () => {
    const live = new LiveStage(host, { onLost: vi.fn() });
    live.show(new Group());
    await browser.show(host);
    await drawOnce();

    live.move({ azimuth: 1, zoom: 2 });
    live.setLook("wire");
    await drawOnce();

    const stage = FakeModelStage.last;
    expect(stage.view).toEqual({
      ...HOME_VIEW,
      azimuth: HOME_VIEW.azimuth + 1,
      zoom: 2,
    });
    expect(stage.looks.at(-1)).toEqual(["wire", "wire", 1]);
    expect(browser.isDrawing()).toBe(false);
    live.destroy();
  });

  it("has the model of a card where the pointer turned it in one frame", async () => {
    const cover = new CoverStage(host, new Group());
    await browser.show(host);
    await drawOnce();

    cover.turn(0.25);
    await drawOnce();

    expect(FakeModelStage.last.view.azimuth).toBeCloseTo(
      HOME_VIEW.azimuth - Math.PI / 2,
    );
    expect(browser.isDrawing()).toBe(false);
    cover.close();
  });

  describe("a room", () => {
    const onRendered = vi.fn();
    let live: LiveScene;

    beforeEach(async () => {
      onRendered.mockClear();
      live = new LiveScene(host, {
        frame: host,
        isCalm: false,
        onLost: vi.fn(),
        onPick: vi.fn(),
        onRendered,
        onDraw: vi.fn(),
      });
      live.compose({
        camera: { target: [0, 0, 0], distance: 5, azimuth: 0, elevation: 0.2 },
        reach: { x: 1, z: 1 },
      });
      await browser.show(host);
    });

    afterEach(() => live.destroy());

    it("is rendered at once, without its buckets", async () => {
      live.render();
      await drawOnce();

      expect(FakeSceneStage.last.isFrugal).toBe(true);
      expect(FakeSceneStage.last.pictures.at(-1)).toEqual({ look: "render" });
      expect(onRendered).toHaveBeenCalledOnce();
    });

    it("has a piece where it was sent in one frame", async () => {
      live.add("sofa", new Group(), { x: 0, z: 0, turn: 0 });
      await drawOnce();
      expect(FakeSceneStage.last.placeOf("sofa").lift).toBe(0);

      live.turn("sofa", 1);
      await drawOnce();

      expect(FakeSceneStage.last.placeOf("sofa").turn).toBe(1);
      expect(browser.isDrawing()).toBe(false);
    });
  });
});
