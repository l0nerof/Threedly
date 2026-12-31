import { buildModelUploadStoragePath } from "@/src/business/utils/modelUpload";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  demoFileRow,
  isDemoFileMissing,
} from "../../scripts/post-seed-demo-files.mjs";
import { DESIGNER_MODEL_ASSIGNMENTS } from "../../scripts/post-seed-designers.mjs";
import { describe, expect, it } from "../fixtures";

type Gltf = {
  nodes: { mesh?: number }[];
  meshes: { primitives: { indices: number }[] }[];
  accessors: { count: number }[];
};

function readGlb(slug: string) {
  const bytes = readFileSync(join("public/demo", `${slug}.glb`));
  const { nodes, meshes, accessors } = JSON.parse(
    bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString("utf8"),
  ) as Gltf;
  const corners = nodes
    .flatMap(({ mesh }) => (mesh === undefined ? [] : meshes[mesh].primitives))
    .reduce((sum, { indices }) => sum + accessors[indices].count, 0);

  return { bytes: bytes.length, triangles: corners / 3 };
}

describe("demo seed data", () => {
  const seed = readFileSync("supabase/seeds/02_models.sql", "utf8");

  it("says of every model what its file has", () => {
    const models = [
      ...seed.matchAll(
        /'\/demo\/([\w-]+)\.glb',\s*'\w+',\s*'\w+',\s*'(\w+)',\s*(\d+),\s*(\d+),/g,
      ),
    ].map(([, slug, format, size, polygons]) => ({
      slug,
      polygons: Number(polygons),
      // There is no FBX or 3ds Max file to compare with.
      size: format === "glb" ? Number(size) : null,
    }));

    expect(models).toHaveLength(48);
    expect(models).toEqual(
      models.map(({ slug, size }) => {
        const { bytes, triangles } = readGlb(slug);
        return {
          slug,
          polygons: triangles,
          size: size === null ? null : bytes,
        };
      }),
    );
  });

  it("gives every model an author, since a download asks for one", () => {
    const theirs = Object.values<string[]>(DESIGNER_MODEL_ASSIGNMENTS).flat();
    const others = [...seed.matchAll(/'1{8}-1{4}-1{4}-1{4}-1{9}(\d{3})'/g)]
      .map(([, number]) => number)
      .filter((number) => !theirs.some((id) => id.endsWith(number)));

    // These are the demo account's own.
    expect(others).toEqual("104 106 107 108 109 110 111 112".split(" "));
  });

  const model = {
    id: "11111111-1111-1111-1111-111111111101",
    slug: "nordic-accent-chair",
    creator_id: "af58d320-d936-4377-8a92-bdd11df36839",
  };
  const row = demoFileRow(model, 75_076);

  it("puts a file where a download looks for it", () => {
    expect(row.object_path).toBe(
      buildModelUploadStoragePath({
        userId: model.creator_id,
        modelId: model.id,
        fileName: "nordic-accent-chair.glb",
      }),
    );
  });

  it.each([
    ["no file", undefined],
    [
      "a placeholder",
      { object_path: "demo/nordic-accent-chair.glb", file_size_bytes: 75_076 },
    ],
    [
      "an older version",
      { object_path: row.object_path, file_size_bytes: 1_000 },
    ],
  ])("puts a file in the place of %s", (_, current) => {
    expect(isDemoFileMissing(row, current)).toBe(true);
  });

  it.each([
    [
      "the same file",
      { object_path: row.object_path, file_size_bytes: 75_076 },
    ],
    [
      "what its creator published instead",
      {
        object_path: `${model.creator_id}/${model.id}/chair-v2.glb`,
        file_size_bytes: 1_000,
      },
    ],
  ])("leaves %s where it is", (_, current) => {
    expect(isDemoFileMissing(row, current)).toBe(false);
  });
});
