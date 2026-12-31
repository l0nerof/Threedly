import { NO_CATALOG_FILTERS } from "@/src/business/constants/catalogConfig";
import {
  flattenCategoryGroups,
  pickableCatalogGroups,
  readCatalogFilters,
  resolveCategoryGroupLabel,
  resolveOptionLabel,
  tickCategory,
  tickGroup,
} from "@/src/business/utils/catalogFilters";
import { describe, expect, it } from "../fixtures";

describe("catalog filter utils", () => {
  const categoryGroups = [
    {
      value: "furniture",
      label: "Furniture",
      categories: [
        { id: "category-1", value: "chairs", label: "Chairs" },
        { id: "category-2", value: "sofas", label: "Sofas" },
      ],
    },
    {
      value: "decor",
      label: "Decor",
      categories: [{ id: "category-3", value: "vases", label: "Vases" }],
    },
  ];

  describe("readCatalogFilters", () => {
    it("lets single categories win over whole groups", () => {
      expect(
        readCatalogFilters(
          new URLSearchParams("group=decor&category=chairs,sofas"),
        ),
      ).toEqual({ ...NO_CATALOG_FILTERS, categories: ["chairs", "sofas"] });
    });

    it("drops the plans and formats that do not exist", () => {
      expect(
        readCatalogFilters(
          new URLSearchParams("plans=gold,pro&formats=glb,zip,"),
        ),
      ).toEqual({ ...NO_CATALOG_FILTERS, plans: ["pro"], formats: ["glb"] });
    });
  });

  describe("the tree of categories", () => {
    const tree = categoryGroups.map((group, index) => ({ ...group, index }));
    const picked = (search: string) =>
      readCatalogFilters(new URLSearchParams(search));

    it.each([
      ["", "sofas", "category=sofas"],
      ["category=sofas", "vases", "category=sofas,vases"],
      ["category=sofas,vases", "sofas", "category=vases"],
      // The last one of a group makes it whole, and the other way round.
      ["category=sofas", "chairs", "group=furniture"],
      ["group=furniture", "chairs", "category=sofas"],
      // A group of one is that one.
      ["", "vases", "category=vases"],
      ["group=decor", "vases", ""],
    ])("from %j a tick at %s leads to %j", (before, category, after) => {
      expect(tickCategory(picked(before), tree, category)).toEqual(
        picked(after),
      );
    });

    it.each([
      ["", "furniture", "group=furniture"],
      ["group=furniture", "furniture", ""],
      // What is missing first.
      ["category=sofas", "furniture", "group=furniture"],
      ["category=vases", "furniture", "category=vases,sofas,chairs"],
      ["category=sofas,chairs,vases", "furniture", "category=vases"],
      ["", "decor", "category=vases"],
    ])("from %j a tick at all of %s leads to %j", (before, group, after) => {
      const next = tickGroup(picked(before), tree, group);

      expect({ ...next, categories: next.categories.toSorted() }).toEqual({
        ...picked(after),
        categories: picked(after).categories.toSorted(),
      });
    });

    it("leaves the plans and the formats alone", () => {
      expect(
        tickCategory(picked("plans=pro&formats=glb"), tree, "sofas"),
      ).toEqual(picked("category=sofas&plans=pro&formats=glb"));
    });
  });

  it("keeps the place of a group when others are left out", () => {
    const withModels = (value: string) => ({
      id: value,
      value,
      label: value,
      modelsCount: 3,
    });

    expect(
      pickableCatalogGroups(
        [
          { value: "textures", label: "Textures", categories: [] },
          { value: "decor", label: "Decor", categories: [withModels("vases")] },
        ],
        NO_CATALOG_FILTERS,
      ).map(({ index, value }) => [value, index]),
    ).toEqual([["decor", 1]]);
  });

  describe("resolveOptionLabel", () => {
    it("returns the matching option label", () => {
      expect(
        resolveOptionLabel(
          [
            { value: "chairs", label: "Chairs" },
            { value: "sofas", label: "Sofas" },
          ],
          "sofas",
        ),
      ).toBe("Sofas");
    });

    it("formats unknown dashed values as readable labels", () => {
      expect(resolveOptionLabel([], "outdoor-lighting")).toBe(
        "Outdoor Lighting",
      );
    });
  });

  describe("grouped category helpers", () => {
    it("flattens category groups into catalog filter options", () => {
      expect(flattenCategoryGroups(categoryGroups)).toEqual([
        { id: "category-1", value: "chairs", label: "Chairs" },
        { id: "category-2", value: "sofas", label: "Sofas" },
        { id: "category-3", value: "vases", label: "Vases" },
      ]);
    });

    it("resolves group labels and formats unknown group slugs", () => {
      expect(resolveCategoryGroupLabel(categoryGroups, "decor")).toBe("Decor");
      expect(resolveCategoryGroupLabel(categoryGroups, "outdoor-assets")).toBe(
        "Outdoor Assets",
      );
    });
  });
});
