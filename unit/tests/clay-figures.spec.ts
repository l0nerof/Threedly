// @vitest-environment node
import {
  CATEGORY_CLAYS,
  CLAY_TONES,
  type CategoryClay,
} from "@/src/business/constants/clay";
import { buildFigure } from "@/src/business/utils/clay/figures";
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "../fixtures";

const clays = Object.entries(CATEGORY_CLAYS) as [string, CategoryClay][];
const figures = clays.flatMap(([, { figure, tileFigure }]) => [
  figure,
  tileFigure,
]);

describe("clay figures", () => {
  it.each(figures)("%s stands in the middle of the floor", (figure) => {
    const box = new THREE.Box3().setFromObject(
      buildFigure(figure, new THREE.MeshBasicMaterial()),
    );
    const center = box.getCenter(new THREE.Vector3());
    const size = Math.max(...box.getSize(new THREE.Vector3()).toArray());

    expect(box.min.y).toBeCloseTo(0);
    expect(center.x).toBeCloseTo(0);
    expect(center.z).toBeCloseTo(0);
    // Furniture, in metres.
    expect(size).toBeGreaterThan(0.3);
    expect(size).toBeLessThan(3);
  });

  it.each(figures)("%s has a picture for each theme", (figure) => {
    expect(existsSync(`public/clay/${figure}.webp`)).toBe(true);
    expect(existsSync(`public/clay/${figure}-dark.webp`)).toBe(true);
  });

  // WebGL takes no CSS variables, so the colours are written down twice.
  it.each(clays)("%s: the figures are of the pebbles' clay", (_, clay) => {
    const styles = readFileSync("src/app/[locale]/globals.css", "utf8");
    const number = CLAY_TONES.indexOf(clay.tone) + 1;
    // The first one is the light theme's.
    const [, color] = styles.match(
      new RegExp(`--chart-${number}: (#\\w{6});`),
    )!;

    expect(clay.color).toBe(color);
  });
});
