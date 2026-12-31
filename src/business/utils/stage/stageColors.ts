import type { StageColors } from "./looks";

/** What the theme around `host` paints a stage with. */
export function stageColors(host: Element): StageColors {
  const style = getComputedStyle(host);
  const read = (name: string) => style.getPropertyValue(name).trim();

  return {
    clay: read("--stage-clay"),
    solid: read("--stage-solid"),
    wire: read("--stage-wire"),
    grid: read("--stage-grid"),
    axisX: read("--axis-x"),
    axisY: read("--axis-y"),
    accent: read("--primary"),
    hint: read("--foreground"),
    lamp: read("--stage-lamp"),
  };
}
