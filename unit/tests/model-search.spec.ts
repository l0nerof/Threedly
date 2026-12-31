import {
  fetchCatalogModels,
  fetchCatalogModelsCount,
} from "@/src/app/[locale]/(main-pages)/catalog/actions";
import { vi } from "vitest";
import { beforeEach, describe, expect, it } from "../fixtures";
import {
  addCategory,
  addCategoryGroup,
  addModels,
  database,
  resetDatabase,
} from "../mocks/database";

vi.mock("@/src/business/utils/supabase/server", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

function addModel(
  category_id: string,
  title: string,
  description_ua: string | null,
  description_en: string | null = null,
) {
  addModels(1, {
    category_id,
    description_en,
    description_ua,
    slug: title.toLowerCase().replaceAll(" ", "-"),
    title_en: title,
    title_ua: title,
  });
}

async function search(text: string) {
  const { models } = await fetchCatalogModels({ page: 1, search: text });
  return models.map(({ slug }) => slug).sort();
}

describe("The search for models", () => {
  beforeEach(() => {
    resetDatabase();
    addCategoryGroup("furniture", "Меблі", "Furniture");
    addCategoryGroup("light", "Освітлення", "Lighting");
    addCategory("sofas", "Дивани", "Sofas");
    addCategory("chairs", "Стільці", "Chairs");
    addCategory("tables", "Столи", "Tables");
    addCategory("lighting", "Світильники", "Lighting", "light");
    addCategory("table-lamps", "Настільні лампи", "Table lamps", "light");

    addModel("sofas", "Cloud Sofa", "Мʼякий диван для великих вітальних.");
    addModel("sofas", "Corner Sectional", "Кутовий диван із шезлонгом.");
    addModel("sofas", "Convertible Futon", null);
    addModel("chairs", "Tulip Side Chair", "Стілець на одній ніжці.");
    addModel(
      "chairs",
      "Velvet Armchair",
      "Оксамитове крісло з підлокітниками.",
    );
    addModel("tables", "Oak Dining Table", "Стіл із масиву дуба.");
    addModel("tables", "Folding Tray", "Піднос на ніжках.");
    addModel("lighting", "Sputnik Chandelier", "Люстра-супутник.", "Brass.");
    addModel(
      "lighting",
      "Arc Lamp",
      "Світло над столом.",
      "For a reading corner.",
    );
  });

  it.each([
    // The category's name, in any form and in both languages.
    ["диван", ["cloud-sofa", "convertible-futon", "corner-sectional"]],
    ["Дивани", ["cloud-sofa", "convertible-futon", "corner-sectional"]],
    ["диванів", ["cloud-sofa", "convertible-futon", "corner-sectional"]],
    ["sofas", ["cloud-sofa", "convertible-futon", "corner-sectional"]],
    ["couch", ["cloud-sofa", "convertible-futon", "corner-sectional"]],
    // «Стіл» also begins «Стілець» and «Стільці».
    ["стіл", ["folding-tray", "oak-dining-table"]],
    ["стілець", ["tulip-side-chair", "velvet-armchair"]],
    // The category's group.
    ["освітлення", ["arc-lamp", "sputnik-chandelier"]],
    // The description, where the word may have another ending.
    ["крісла", ["velvet-armchair"]],
    ["люстри", ["sputnik-chandelier"]],
    ["brass", ["sputnik-chandelier"]],
    // The title, and any part of it.
    ["chandel", ["sputnik-chandelier"]],
    ["armchairs", ["velvet-armchair"]],
  ])("finds by «%s»", async (text, slugs) => {
    expect(await search(text)).toEqual(slugs);
  });

  it("asks for every word, wherever each of them is", async () => {
    expect(await search("кутовий диван")).toEqual(["corner-sectional"]);
    expect(await search("sofa cloud")).toEqual(["cloud-sofa"]);
    expect(await search("оксамитовий диван")).toEqual([]);
  });

  it("takes the name of a category in a description only as a whole word", async () => {
    addModel("lighting", "Tray Lamp", "Стане на стіл.");
    addModel("lighting", "Desk Lamp", "Для білої стільниці.");

    expect(await search("стіл")).toEqual([
      "folding-tray",
      "oak-dining-table",
      "tray-lamp",
    ]);
  });

  it("leaves out words that say nothing about a model", async () => {
    expect(await search("стіл із дуба")).toEqual(["oak-dining-table"]);
    expect(await search("диван для вітальних")).toEqual(["cloud-sofa"]);
    expect(await search("the futon")).toEqual(["convertible-futon"]);
    expect(await search("диван із шезлонгом")).toEqual(["corner-sectional"]);
  });

  it.each(["м'який", "м’який", "мʼякий", "М`ЯКИЙ"])(
    "takes any apostrophe: %s",
    async (text) => {
      expect(await search(text)).toEqual(["cloud-sofa"]);
    },
  );

  it("is not confused by the signs of a filter", async () => {
    expect(await search("cloud, (sofa)")).toEqual(["cloud-sofa"]);
    expect(await search("%_*.")).toEqual([]);
    expect(await search("sofa.*")).toEqual([
      "cloud-sofa",
      "convertible-futon",
      "corner-sectional",
    ]);
  });

  it("shows everything while nothing is asked", async () => {
    expect(await search("")).toHaveLength(9);
  });

  it("counts the same models that it lists", async () => {
    expect(await fetchCatalogModelsCount({ search: "диван" })).toBe(3);
    expect(
      await fetchCatalogModelsCount({ categories: ["tables"], search: "стіл" }),
    ).toBe(2);
    expect(
      await fetchCatalogModelsCount({ categories: ["chairs"], search: "стіл" }),
    ).toBe(0);
  });

  it("fails when the categories cannot be read", async () => {
    database.broken.add("categories");

    await expect(search("диван")).rejects.toThrow("categories cannot be read");
  });
});
