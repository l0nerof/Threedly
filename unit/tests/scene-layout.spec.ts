import { layOutCubes, scaleToFit } from "@/src/business/utils/cubes/layout";
import { downloadMarks } from "@/src/business/utils/downloadMarks";
import { BucketRun, spiral } from "@/src/business/utils/scene/buckets";
import { lineUp } from "@/src/business/utils/scene/lineUp";
import { placeAxes } from "@/src/business/utils/stage/placeAxes";
import { rulerStep } from "@/src/business/utils/tracks/rulerStep";
import { describe, expect, it } from "../fixtures";

const key = ({ col, row }: { col: number; row: number }) => `${col}:${row}`;

describe("a picture rendered in buckets", () => {
  it("goes round from the middle outwards", () => {
    expect(spiral(3, 3).map(key)).toEqual([
      "1:1",
      "2:1",
      "2:2",
      "1:2",
      "0:2",
      "0:1",
      "0:0",
      "1:0",
      "2:0",
    ]);
  });

  it.each([
    [1, 1],
    [7, 2],
    [2, 9],
    [16, 12],
  ])("has every one of %i × %i cells once", (cols, rows) => {
    const cells = spiral(cols, rows).map(key);

    expect(cells).toHaveLength(cols * rows);
    expect(new Set(cells).size).toBe(cols * rows);
  });

  it("is rendered by seven at a time, in about a second and a half", () => {
    const run = new BucketRun(16, 12);
    expect(run.rendered).toHaveLength(0);
    expect(run.working).toHaveLength(7);
    expect(run.isDone).toBe(false);

    let seconds = 0;
    while (!run.isDone && seconds < 10) {
      run.advance(1 / 60);
      seconds += 1 / 60;
      // Each cell is with one worker or done.
      const busy = [...run.rendered, ...run.working].map(key);
      expect(new Set(busy).size).toBe(busy.length);
    }

    expect(seconds).toBeGreaterThan(1.2);
    expect(seconds).toBeLessThan(1.9);
    expect(run.rendered).toHaveLength(192);
    expect(run.working).toHaveLength(0);
  });

  it("catches up after one long frame", () => {
    const run = new BucketRun(4, 3);

    run.advance(20);

    expect(run.isDone).toBe(true);
    expect(run.rendered).toHaveLength(12);
  });
});

describe("models in a row", () => {
  const chair = { width: 0.8, depth: 0.8, height: 0.9 };
  const sofa = { width: 2.4, depth: 1, height: 0.8 };
  const lamp = { width: 0.5, depth: 0.5, height: 2 };

  it("stand around the middle, askew by turns, and do not touch", () => {
    const { places, reach } = lineUp([chair, sofa, chair]);

    expect(places[1].x).toBeCloseTo(0);
    expect(places[0].x).toBeCloseTo(-places[2].x);
    expect(places.map(({ turn }) => Math.sign(turn))).toEqual([1, -1, 1]);
    // Half a chair, half a sofa and the gap, all of it more as they are turned.
    expect(places[2].x).toBeGreaterThan(0.4 + 1.2 + 0.45);
    expect(places[2].x).toBeLessThan(2.4);
    expect(reach).toBeGreaterThan(places[2].x + 0.4);
  });

  it("are seen from farther away in a narrow frame or beside a tall one", () => {
    const row = lineUp([chair, sofa, chair]);
    const wide = row.cameraFor(4).distance;

    expect(row.cameraFor(1).distance).toBeGreaterThan(wide * 2);
    // Wide enough for the row: now it is as far as the tallest one needs.
    expect(row.cameraFor(40).distance).toBe(row.cameraFor(400).distance);
    expect(lineUp([chair, lamp]).cameraFor(400).distance).toBeGreaterThan(
      lineUp([chair, chair]).cameraFor(400).distance * 2,
    );
  });
});

describe("an array of cubes", () => {
  const sides = (count: number) => {
    const cubes = layOutCubes(count);
    return [
      cubes.length,
      Math.max(...cubes.map(({ col }) => col)) + 1,
      Math.max(...cubes.map(({ row }) => row)) + 1,
    ];
  };

  it.each([
    [5, [5, 5, 1]],
    [25, [25, 5, 5]],
    [100, [100, 10, 10]],
    [30, [30, 6, 5]],
  ])("of %i is a row or a square", (count, expected) => {
    expect(sides(count)).toEqual(expected);
  });

  it("is in the middle, with the farthest cube painted first", () => {
    const cubes = layOutCubes(25);
    const sum = (name: "x" | "y") =>
      cubes.reduce((total, cube) => total + cube[name], 0);

    expect(sum("x")).toBeCloseTo(0);
    expect(sum("y")).toBeCloseTo(0);
    expect(key(cubes[0])).toBe("0:0");
    expect(key(cubes.at(-1)!)).toBe("4:4");
    const heights = cubes.map(({ y }) => y);
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
  });

  it("fills its slot, but few cubes do not grow without end", () => {
    const hundred = layOutCubes(100);
    const scale = scaleToFit(hundred, 320, 176);
    const across = Math.max(...hundred.map(({ x }) => Math.abs(x))) * 2;

    expect(across * scale).toBeLessThan(320);
    expect(across * scale).toBeGreaterThan(160);
    expect(scaleToFit(hundred, 640, 352)).toBeCloseTo(scale * 2);
    expect(scaleToFit(layOutCubes(1), 2000, 2000)).toBe(2.6);
  });
});

describe("the ruler of a timeline", () => {
  it.each([
    [80, 1],
    [36, 1],
    [35, 2],
    [12, 5],
    [3.6, 10],
    [2, 20],
    [0.04, 1000],
    [0.03, 2000],
  ])("with %d px for a number shows every %i-th", (unit, step) => {
    expect(rulerStep(unit, 36)).toBe(step);
  });

  it("shows none where it has no room", () => {
    expect(rulerStep(0, 36)).toBe(Infinity);
  });
});

describe("the row of a month's downloads", () => {
  it.each([
    ["a free plan", 5, 5, { count: 5, used: 0 }],
    ["some used", 3, 5, { count: 5, used: 2 }],
    ["a pro plan", 18, 25, { count: 25, used: 7 }],
    ["all used", 0, 25, { count: 25, used: 25 }],
    ["four downloads in a mark", 100, 100, { count: 25, used: 0 }],
    ["a mark that is not used up yet", 97, 100, { count: 25, used: 0 }],
    ["one that is", 96, 100, { count: 25, used: 1 }],
    ["the last one", 1, 100, { count: 25, used: 24 }],
  ])("for %s", (_, left, limit, expected) => {
    expect(downloadMarks(left, limit)).toEqual(expected);
  });
});

describe("the axes in the corner of a viewer", () => {
  function gizmo() {
    const root = document.createElement("div");
    root.innerHTML = ["x", "y", "z"]
      .map(
        (axis) =>
          `<svg><line data-axis="${axis}" /></svg><button data-axis="${axis}"></button>`,
      )
      .join("");
    return root;
  }

  /** Where the end of an axis is, and how near it comes. */
  function endOf(root: HTMLElement, axis: string) {
    const line = root.querySelector(`line[data-axis="${axis}"]`)!;
    const button = root.querySelector<HTMLElement>(
      `button[data-axis="${axis}"]`,
    )!;
    return {
      x: Number(line.getAttribute("x2")),
      y: Number(line.getAttribute("y2")),
      layer: Number(button.style.zIndex),
    };
  }

  it("turn with the camera, the nearest one on top", () => {
    const root = gizmo();

    placeAxes(root, { azimuth: 0, elevation: 0, zoom: 1 });
    expect(endOf(root, "x")).toEqual({ x: 26, y: 0, layer: 10 });
    expect(endOf(root, "z")).toMatchObject({ y: -26, layer: 10 });
    expect(endOf(root, "y").layer).toBe(20);

    // From the right side: X now comes to the viewer, and Y goes to the left.
    placeAxes(root, { azimuth: Math.PI / 2, elevation: 0, zoom: 1 });
    expect(endOf(root, "x").layer).toBe(20);
    expect(endOf(root, "y")).toMatchObject({ x: -26, layer: 10 });

    // From above, the front is at the bottom.
    placeAxes(root, { azimuth: 0, elevation: Math.PI / 2, zoom: 1 });
    expect(endOf(root, "z").layer).toBe(20);
    expect(endOf(root, "y")).toMatchObject({ y: 26, layer: 10 });
  });

  it("never let one button of 24 px cover another", () => {
    const root = gizmo();
    const covered: string[] = [];

    for (let turn = -180; turn < 180; turn += 15) {
      for (const tilt of [0, 5, 15, 30, 45, 60, 85]) {
        const [azimuth, elevation] = [turn, tilt].map(
          (degrees) => (degrees * Math.PI) / 180,
        );
        placeAxes(root, { azimuth, elevation, zoom: 1 });
        const [x, y, z] = ["x", "y", "z"].map((axis) => endOf(root, axis));
        const gaps = [
          [x, y],
          [y, z],
          [x, z],
        ].map(([a, b]) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)));
        if (Math.min(...gaps) < 24) covered.push(`${turn}°, ${tilt}° up`);
      }
    }

    expect(covered).toEqual([]);
  });
});
