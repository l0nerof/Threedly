import { LiveFigure } from "@/src/business/utils/clay/liveFigure";
import { CoverStage } from "@/src/business/utils/stage/coverStage";
import { hasGraphicsCard } from "@/src/business/utils/stage/graphics";
import { LiveStage } from "@/src/business/utils/stage/liveStage";
import { Group } from "three";
import { vi } from "vitest";
import { afterEach, beforeEach, describe, expect, it } from "../fixtures";
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";
import { FakeModelStage } from "../mocks/model-stage";
import { FakeTurntable } from "../mocks/turntable";

vi.mock("@/src/business/utils/stage/modelStage", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ModelStage: (await import("../mocks/model-stage")).FakeModelStage,
}));
vi.mock("@/src/business/utils/clay/turntable", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Turntable: (await import("../mocks/turntable")).FakeTurntable,
}));

describe("in a browser without a graphics card", () => {
  let browser: ClayBrowser;
  let host: HTMLElement;

  beforeEach(() => {
    browser = installClayBrowser({ hasCard: false });
    host = document.createElement("div");
    document.body.append(host);
  });

  afterEach(() => {
    FakeModelStage.reset();
    FakeTurntable.reset();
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

  it("turns the figure of the first screen with less work", async () => {
    const live = new LiveFigure(host, vi.fn());
    const [turntable] = FakeTurntable.made;

    expect(turntable.isFrugal).toBe(true);
    await browser.resize(2800, 1000);
    expect(turntable.sizes.at(-1)).toEqual([2800, 1000, 0.5]);
    live.destroy();
  });
});
