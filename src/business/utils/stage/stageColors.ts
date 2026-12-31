import type { StageColors } from "./modelStage";

/** What the theme around `host` paints a stage with: `--stage-*`. */
export function stageColors(host: Element): StageColors {
  const style = getComputedStyle(host);
  const read = (name: string) => style.getPropertyValue(name).trim();

  return {
    clay: read("--stage-clay"),
    solid: read("--stage-solid"),
    wire: read("--stage-wire"),
    grid: read("--stage-grid"),
  };
}
