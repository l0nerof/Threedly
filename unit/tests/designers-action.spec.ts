import {
  fetchDesignerByUsername,
  fetchDesigners,
  fetchDesignersCount,
} from "@/src/app/[locale]/(main-pages)/designers/actions";
import type { DesignersResult } from "@/src/business/types/designer";
import { vi } from "vitest";
import { beforeEach, describe, expect, it } from "../fixtures";
import {
  addCategory,
  addCategoryGroup,
  addDesigner,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";

vi.mock("@/src/business/utils/supabase/server", async () => {
  const { createDatabaseClientMock } = await import("../mocks/database");
  return { createClient: async () => createDatabaseClientMock() };
});

beforeEach(() => {
  resetDatabase();
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
});

const names = ({ designers }: DesignersResult) =>
  designers.map(({ username }) => username);

function addManyDesigners(count: number) {
  for (let number = 1; number <= count; number += 1)
    addDesigner(`designer_${String(number).padStart(2, "0")}`);
}

describe("fetchDesigners", () => {
  it("tells how many published models each has, and shows the most downloaded", async () => {
    addDesigner("anna");
    for (const [cover, download_count] of [
      ["/fifth.webp", 5],
      ["/first.webp", 40],
      ["/third.webp", 10],
      ["/second.webp", 20],
    ] as const)
      addModels(1, {
        creator_id: "anna",
        cover_image_path: cover,
        download_count,
      });
    addModels(1, {
      creator_id: "anna",
      cover_image_path: "/draft.webp",
      download_count: 99,
      status: "draft",
    });

    const { designers } = await fetchDesigners({ page: 1 });

    expect(designers).toMatchObject([
      {
        username: "anna",
        model_count: 4,
        covers: ["/first.webp", "/second.webp", "/third.webp"],
      },
    ]);
  });

  it("leaves out those who may not publish", async () => {
    addDesigner("anna");
    addDesigner("reader", { can_upload: false });

    const result = await fetchDesigners({ page: 1 });

    expect(names(result)).toEqual(["anna"]);
    expect(result.totalCount).toBe(1);
  });

  it.each([
    ["popular", ["one_hit", "many_models", "newcomer"]],
    ["models", ["many_models", "one_hit", "newcomer"]],
    ["newest", ["newcomer", "one_hit", "many_models"]],
  ] as const)("sorts by %s", async (sort, order) => {
    addDesigner("many_models", { created_at: "2026-01-01T10:00:00.000Z" });
    addDesigner("one_hit", { created_at: "2026-02-01T10:00:00.000Z" });
    addDesigner("newcomer", { created_at: "2026-03-01T10:00:00.000Z" });
    addModels(3, { creator_id: "many_models", download_count: 10 });
    addModels(1, { creator_id: "one_hit", download_count: 50 });

    expect(names(await fetchDesigners({ page: 1, sort }))).toEqual(order);
  });

  it("shows everyone once, whatever order the database keeps equals in", async () => {
    addManyDesigners(15);

    const first = await fetchDesigners({ page: 1 });
    database.tables.profiles.reverse();
    const second = await fetchDesigners({ page: 2 });

    expect(first.designers).toHaveLength(12);
    expect(new Set([...names(first), ...names(second)]).size).toBe(15);
  });

  it("goes back to the first page when the asked one is past the end", async () => {
    addManyDesigners(13);

    const second = await fetchDesigners({ page: 2 });
    const ninth = await fetchDesigners({ page: 9 });

    expect(second.page).toBe(2);
    expect(second.designers).toHaveLength(1);
    expect(ninth.page).toBe(1);
    expect(ninth.designers).toHaveLength(12);
    expect(ninth.totalCount).toBe(13);
  });

  describe("filters", () => {
    beforeEach(() => {
      addCategoryGroup("furniture");
      addCategoryGroup("lighting");
      addCategoryGroup("decor");
      addCategory("sofas", "Дивани", "Sofas", "furniture");
      addCategory("lamps", "Лампи", "Lamps", "lighting");
      addCategory("vases", "Вази", "Vases", "decor");
      addDesigner("sofa_studio", { plan_key: "pro" });
      addDesigner("lamp_studio", { plan_key: "max" });
      addDesigner("anna", { plan_key: "max" });
      addModels(1, { creator_id: "sofa_studio", category_id: "sofas" });
      addModels(1, { creator_id: "lamp_studio", category_id: "lamps" });
      addModels(1, {
        creator_id: "anna",
        category_id: "vases",
        status: "draft",
      });
    });

    it.each([
      [{ groups: ["furniture"] }, ["sofa_studio"]],
      [{ groups: ["furniture", "lighting"] }, ["lamp_studio", "sofa_studio"]],
      [{ groups: ["decor"] }, []],
      [{ groups: ["no-such-group"] }, []],
      [{ levels: ["max"] }, ["anna", "lamp_studio"]],
      [{ search: "Studio" }, ["lamp_studio", "sofa_studio"]],
      [{ search: "@anna" }, ["anna"]],
      [{ search: "studio", levels: ["max"] }, ["lamp_studio"]],
    ] as const)("%j leave %j", async (picked, left) => {
      const filters = structuredClone(picked) as Parameters<
        typeof fetchDesignersCount
      >[0];
      const result = await fetchDesigners({ page: 1, ...filters });

      expect(names(result).sort()).toEqual(left);
      expect(result.totalCount).toBe(left.length);
      expect(await fetchDesignersCount(filters)).toBe(left.length);
    });
  });

  it("fails when the database does", async () => {
    addDesigner("anna");
    database.broken = new Set(["models"]);

    await expect(fetchDesigners({ page: 1 })).rejects.toThrow(
      "models cannot be read",
    );
  });
});

describe("fetchDesignerByUsername", () => {
  it("finds a designer, with the address of their picture", async () => {
    addDesigner("anna", { avatar_path: "anna/avatar", bio: "Soft sofas." });

    expect(await fetchDesignerByUsername("anna")).toMatchObject({
      id: "anna",
      username: "anna",
      bio: "Soft sofas.",
      avatar_path:
        "https://example.supabase.co/storage/v1/object/public/avatars/anna/avatar",
    });
  });

  it("finds nobody by an unknown name or among those who may not publish", async () => {
    addDesigner("reader", { can_upload: false });

    expect(await fetchDesignerByUsername("reader")).toBeNull();
    expect(await fetchDesignerByUsername("nobody")).toBeNull();
  });
});
