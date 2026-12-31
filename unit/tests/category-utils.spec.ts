import { LocaleCode } from "@/src/business/constants/localization";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { describe, expect, it } from "../fixtures";

describe("category utils", () => {
  it("maps category groups with their localized categories", () => {
    const groups = mapCategoryGroupRowsToOptions(
      [
        {
          id: "group-furniture",
          slug: "furniture",
          name_ua: "Меблі",
          name_en: "Furniture",
          sort_order: 10,
          categories: [],
        },
        {
          id: "group-materials",
          slug: "materials",
          name_ua: "Матеріали",
          name_en: "Materials",
          sort_order: 20,
          categories: [
            {
              id: "category-wood",
              slug: "wood",
              name_ua: "Дерево",
              name_en: "Wood",
              sort_order: 10,
              is_featured: true,
            },
          ],
        },
      ],
      LocaleCode.English,
    );

    expect(groups).toEqual([
      {
        id: "group-furniture",
        value: "furniture",
        label: "Furniture",
        categories: [],
      },
      {
        id: "group-materials",
        value: "materials",
        label: "Materials",
        categories: [
          {
            id: "category-wood",
            value: "wood",
            label: "Wood",
            isFeatured: true,
          },
        ],
      },
    ]);
  });

  it("tells which categories have models, where the models were asked for", () => {
    const category = (slug: string, models?: { count: number }[]) => ({
      id: slug,
      slug,
      name_ua: slug,
      name_en: slug,
      sort_order: 10,
      is_featured: false,
      models,
    });
    const [group] = mapCategoryGroupRowsToOptions(
      [
        {
          id: "group-furniture",
          slug: "furniture",
          name_ua: "Меблі",
          name_en: "Furniture",
          sort_order: 10,
          categories: [
            category("chairs", [{ count: 13 }]),
            category("beds", [{ count: 0 }]),
            category("sofas"),
          ],
        },
      ],
      LocaleCode.Ukrainian,
    );

    expect(
      Object.fromEntries(
        group.categories.map(({ modelsCount, value }) => [value, modelsCount]),
      ),
    ).toEqual({ beds: 0, chairs: 13, sofas: undefined });
  });

  it("writes Ukrainian names with the apostrophe that the font draws right", () => {
    const [group] = mapCategoryGroupRowsToOptions(
      [
        {
          id: "group-soft",
          slug: "soft",
          name_ua: "М\u02BCякі меблі",
          name_en: "Soft furniture",
          sort_order: 10,
          categories: [],
        },
      ],
      LocaleCode.Ukrainian,
    );

    expect(group.label).toBe("М\u2019які меблі");
  });
});
