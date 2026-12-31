import type { ViewableModelExtension } from "@/src/business/types/modelUpload";
import { measureModel } from "@/src/business/utils/stage/measureModel";
import {
  ModelFileError,
  type ReadModel,
  readModelFile,
  turnUp,
} from "@/src/business/utils/stage/readModelFile";
import { Light, Mesh, MeshStandardMaterial } from "three";
import { type Mock, vi } from "vitest";
import { afterEach, beforeEach, describe, expect, it } from "../fixtures";
import {
  boxFbx,
  demoModel,
  installPictures,
  plateObj,
  triangleGltf,
} from "../mocks/model-files";

const read = (file: File) =>
  readModelFile(file, file.name.split(".").at(-1) as ViewableModelExtension);

/** Centimetres, across, deep and high. */
function sizeOf({ object }: ReadModel) {
  const { width, depth, height } = measureModel(object);
  return [width, depth, height].map((side) => Math.round(side * 100));
}

function materialsOf({ object }: ReadModel) {
  const materials: MeshStandardMaterial[] = [];
  object.traverse((part) => {
    if (part instanceof Mesh) materials.push(...[part.material].flat());
  });
  return materials;
}

async function failureOf(file: File) {
  const error = await read(file).catch((reason: unknown) => reason);
  if (error instanceof ModelFileError) return error;
  throw new Error("The file was read");
}

describe("reading a chosen model in the browser", () => {
  let fetchMock: Mock<typeof fetch>;

  beforeEach(() => {
    const load = globalThis.fetch;
    fetchMock = vi.fn((address) => load(address));
    vi.stubGlobal("fetch", fetchMock);
    installPictures();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("counts what a GLB is made of and knows its size", async () => {
    const model = await read(demoModel("velvet-tuxedo-sofa"));

    expect(sizeOf(model)).toEqual([210, 90, 74]);
    expect(model).toMatchObject({
      triangles: 4168,
      materials: 2,
      isMetric: true,
      isUpKnown: true,
      missing: [],
    });
  });

  it("puts out the lamps of the file: the stage has light of its own", async () => {
    const { object } = await read(triangleGltf());

    const lamps: boolean[] = [];
    object.traverse((part) => {
      if (part instanceof Light) lamps.push(part.visible);
    });
    expect(lamps).toEqual([false]);
  });

  it("goes without a picture that lies beside the file, and names it", async () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const model = await read(
      triangleGltf({ picture: "https://example.com/maps/oak%20wood.png" }),
    );

    expect(model.missing).toEqual(["oak wood.png"]);
    expect(materialsOf(model)[0].map).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    // The file of a stranger must not make this browser call anywhere.
    for (const [address] of fetchMock.mock.calls)
      expect(
        String(address instanceof Request ? address.url : address),
      ).toMatch(/^data:/);
  });

  it("names the file that holds the shape when it is not here", async () => {
    expect(
      (await failureOf(triangleGltf({ data: "scene.bin" }))).missing,
    ).toEqual(["scene.bin"]);
  });

  it("turns the units of an FBX into metres and its old paint into new", async () => {
    const model = await read(boxFbx());

    expect(sizeOf(model)).toEqual([80, 40, 90]);
    expect(sizeOf(await read(boxFbx({ unit: 2.54 })))).toEqual([203, 102, 229]);
    expect(model).toMatchObject({
      triangles: 12,
      materials: 1,
      isMetric: true,
      isUpKnown: false,
      missing: ["oak.png"],
    });
    const [paint] = materialsOf(model);
    expect(paint).toBeInstanceOf(MeshStandardMaterial);
    expect(paint.color.getHexString()).toBe("ff0000");
    // A texture without its picture would paint the whole box black.
    expect(paint.map).toBeNull();
  });

  it("waits for the pictures inside an FBX", async () => {
    const model = await read(boxFbx({ content: "iVBORw0KGgo=" }));

    expect(model.missing).toEqual([]);
    expect(materialsOf(model)[0].map?.image).toBeInstanceOf(HTMLImageElement);
  });

  it("does not make up the size of an OBJ, which tells no units", async () => {
    const model = await read(plateObj("mtllib maps\\plate.mtl"));

    expect(model).toMatchObject({
      triangles: 4,
      materials: 2,
      isMetric: false,
      isUpKnown: false,
      up: "y",
      missing: ["plate.mtl"],
    });
  });

  it("puts another axis up, and the first one again", async () => {
    const model = await read(plateObj());
    expect(sizeOf(model)).toEqual([200, 300, 100]);

    const turned = turnUp(model, "z");
    expect(turned.up).toBe("z");
    expect(sizeOf(turned)).toEqual([200, 100, 300]);
    expect(sizeOf(turnUp(turned, "y"))).toEqual([200, 300, 100]);
  });

  it("gives light to a shape whose file says nothing about its sides", async () => {
    const { object } = await read(boxFbx());

    let hasSides = false;
    object.traverse((part) => {
      if (part instanceof Mesh) hasSides = part.geometry.hasAttribute("normal");
    });
    expect(hasSides).toBe(true);
  });

  it.each([
    ["has nothing in it", new File([], "empty.glb")],
    ["is not what it is called", new File(["hello"], "letter.fbx")],
    ["has points alone", new File(["v 0 0 0\nv 1 1 1\n"], "points.obj")],
    [
      "has a shape of no size",
      new File(["v 1 1 1\nv 1 1 1\nv 1 1 1\nf 1 2 3\n"], "dot.obj"),
    ],
  ])("refuses a file that %s", async (_, file) => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect((await failureOf(file)).missing).toEqual([]);
  });
});
