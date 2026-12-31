import { LiveScene } from "@/src/business/utils/scene/liveScene";
import { CoverStage } from "@/src/business/utils/stage/coverStage";
import { hasGraphicsCard } from "@/src/business/utils/stage/graphics";
import { LiveStage } from "@/src/business/utils/stage/liveStage";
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

  it("takes a new look of a room on at once, without its buckets", async () => {
    const onRendered = vi.fn();
    const live = new LiveScene(host, {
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

    live.setLook("render");
    await browser.play(0.1);

    expect(FakeSceneStage.last.isFrugal).toBe(true);
    expect(FakeSceneStage.last.pictures.at(-1)).toEqual({ look: "render" });
    expect(onRendered).toHaveBeenCalledOnce();
    live.destroy();
  });
});
