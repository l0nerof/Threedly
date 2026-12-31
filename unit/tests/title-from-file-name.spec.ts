import { titleFromFileName } from "@/src/business/utils/titleFromFileName";
import { describe, expect, it } from "../fixtures";

describe("a title from the name of a file", () => {
  it.each([
    ["velvet_tuxedo-sofa.glb", "Velvet tuxedo sofa"],
    ["modularSofa_v2.fbx", "Modular Sofa"],
    ["Крісло з горіха.zip", "Крісло з горіха"],
    ["armchair (1).obj", "Armchair"],
    ["oak-table_final_v3 copy 2.max", "Oak table"],
    ["стіл (копія).blend", "Стіл"],
    ["chair.v12.glb", "Chair"],
    ["Eames 670.glb", "Eames 670"],
    ["USB lamp.glb", "USB lamp"],
  ])("%s is «%s»", (fileName, title) => {
    expect(titleFromFileName(fileName)).toBe(title);
  });

  it.each([
    "scene.gltf",
    "Untitled 3.blend",
    "без назви.obj",
    "a_2041.glb",
    "2026-11-03.zip",
    "model_final.fbx",
    ".glb",
  ])("%s says nothing about what is in it", (fileName) => {
    expect(titleFromFileName(fileName)).toBeNull();
  });

  it("is no longer than a title may be", () => {
    const title = titleFromFileName(`${"sofa ".repeat(30)}.glb`);

    expect(title).toHaveLength(89);
    expect(title?.endsWith("sofa")).toBe(true);
  });
});
