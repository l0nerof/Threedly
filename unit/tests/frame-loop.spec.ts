import {
  type FrameLoop,
  startFrameLoop,
} from "@/src/business/utils/clay/frameLoop";
import { vi } from "vitest";
import { afterEach, beforeEach, describe, expect, it } from "../fixtures";
import { type ClayBrowser, installClayBrowser } from "../mocks/clay-browser";

describe("the frames of a drawing that keeps moving", () => {
  const draw = vi.fn(() => true);
  let browser: ClayBrowser;
  let loop: FrameLoop;

  beforeEach(async () => {
    browser = installClayBrowser();
    const target = document.createElement("div");
    loop = startFrameLoop(target, draw);
    await browser.show(target);
    draw.mockClear();
  });

  afterEach(() => {
    loop.stop();
    browser.remove();
  });

  it("come one after another", async () => {
    await browser.play(1, 40);

    expect(draw).toHaveBeenCalledTimes(25);
  });

  it("leave a page that waits for them as much time for itself", async () => {
    await browser.play(2, 100);

    expect(draw).toHaveBeenCalledTimes(10);
  });

  it("go on within a second in a tab that was away for a minute", async () => {
    await browser.play(0.5);
    await browser.play(60, 60_000);
    draw.mockClear();

    await browser.play(1.1);

    expect(draw).toHaveBeenCalled();
  });
});
