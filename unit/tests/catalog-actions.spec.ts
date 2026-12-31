import {
  fetchCatalogModels,
  fetchCatalogModelsCount,
  fetchModelBySlug,
} from "@/src/app/[locale]/(main-pages)/catalog/actions";
import { catalogSortValues } from "@/src/business/constants/catalogConfig";
import { vi } from "vitest";
import { beforeEach, describe, expect, it } from "../fixtures";

const mocks = vi.hoisted(() => ({
  fromMock: vi.fn(),
  groupSelectMock: vi.fn(),
  groupInMock: vi.fn(),
  categorySelectMock: vi.fn(),
  categoryInMock: vi.fn(),
  modelSelectMock: vi.fn(),
  modelEqMock: vi.fn(),
  modelInMock: vi.fn(),
  modelOrderMock: vi.fn(),
  modelRangeMock: vi.fn(),
  modelSingleMock: vi.fn(),
}));

vi.mock("@/src/business/utils/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: mocks.fromMock,
  })),
}));

type CountResult = {
  count: number;
  error: null;
};

function createCountQuery() {
  const query: {
    eq: typeof mocks.modelEqMock;
    in: typeof mocks.modelInMock;
    then: Promise<CountResult>["then"];
  } = {
    eq: mocks.modelEqMock,
    in: mocks.modelInMock,
    then: (...args) =>
      Promise.resolve({ count: 12, error: null }).then(...args),
  };

  mocks.modelEqMock.mockReturnValue(query);
  mocks.modelInMock.mockReturnValue(query);

  return query;
}

type ListAnswer = {
  count: number | null;
  data:
    | { cover_image_path: string; id: string; preview_model_path: string }[]
    | null;
  error: { code: string; message: string } | null;
};

/** What the database answers to the requests for a page, in turn. */
function mockListAnswers(...answers: ListAnswer[]) {
  const query: {
    eq: typeof mocks.modelEqMock;
    in: typeof mocks.modelInMock;
    order: typeof mocks.modelOrderMock;
    range: typeof mocks.modelRangeMock;
    then: Promise<ListAnswer | undefined>["then"];
  } = {
    eq: mocks.modelEqMock,
    in: mocks.modelInMock,
    order: mocks.modelOrderMock,
    range: mocks.modelRangeMock,
    then: (...args) => Promise.resolve(answers.shift()).then(...args),
  };

  mocks.modelSelectMock.mockReturnValue(query);
  mocks.modelEqMock.mockReturnValue(query);
  mocks.modelInMock.mockReturnValue(query);
  mocks.modelOrderMock.mockReturnValue(query);
  mocks.modelRangeMock.mockReturnValue(query);
}

describe("catalog actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";

    const modelQuery = createCountQuery();

    mocks.modelSelectMock.mockReturnValue(modelQuery);
    mocks.groupSelectMock.mockReturnValue({
      in: mocks.groupInMock,
    });
    mocks.groupInMock.mockResolvedValue({
      data: [{ id: "group-furniture" }, { id: "group-decor" }],
      error: null,
    });
    mocks.categorySelectMock.mockReturnValue({
      in: mocks.categoryInMock,
    });
    mocks.categoryInMock.mockResolvedValue({
      data: [{ id: "category-chairs" }, { id: "category-sofas" }],
      error: null,
    });
    mocks.fromMock.mockImplementation((table: string) => {
      if (table === "models") {
        return { select: mocks.modelSelectMock };
      }

      if (table === "category_groups") {
        return { select: mocks.groupSelectMock };
      }

      if (table === "categories") {
        return { select: mocks.categorySelectMock };
      }

      throw new Error(`Unexpected table: ${table}`);
    });
  });

  it("resolves category group slugs before filtering models by child categories", async () => {
    const count = await fetchCatalogModelsCount({
      groups: ["furniture", "decor"],
    });

    expect(count).toBe(12);
    expect(mocks.fromMock).toHaveBeenCalledWith("category_groups");
    expect(mocks.groupSelectMock).toHaveBeenCalledWith("id");
    expect(mocks.groupInMock).toHaveBeenCalledWith("slug", [
      "furniture",
      "decor",
    ]);
    expect(mocks.categorySelectMock).toHaveBeenCalledWith("id");
    expect(mocks.categoryInMock).toHaveBeenCalledWith("group_id", [
      "group-furniture",
      "group-decor",
    ]);
    expect(mocks.modelInMock).toHaveBeenCalledWith("category_id", [
      "category-chairs",
      "category-sofas",
    ]);
  });

  describe("a page of models", () => {
    const model = {
      cover_image_path: "/cover.webp",
      id: "model-1",
      preview_model_path: "/demo/cloud-sofa.glb",
    };

    it.each(catalogSortValues)(
      "never leaves the order of equal models to chance: %s",
      async (sort) => {
        mockListAnswers({ count: 1, data: [model], error: null });

        await fetchCatalogModels({ page: 1, sort });

        expect(mocks.modelOrderMock).toHaveBeenLastCalledWith("id");
      },
    );

    it("is the first one, with the same filters, when the asked one is past the end", async () => {
      mockListAnswers(
        {
          count: null,
          data: null,
          error: {
            code: "PGRST103",
            message: "Requested range not satisfiable",
          },
        },
        { count: 1, data: [model], error: null },
      );

      const result = await fetchCatalogModels({ page: 99, plans: ["pro"] });

      expect(result).toEqual({ models: [model], page: 1, totalCount: 1 });
      expect(mocks.modelRangeMock.mock.calls).toEqual([
        [1176, 1187],
        [0, 11],
      ]);
      expect(mocks.modelInMock.mock.calls).toEqual([
        ["minimum_plan", ["pro"]],
        ["minimum_plan", ["pro"]],
      ]);
    });

    it("fails when the database does", async () => {
      mockListAnswers({
        count: null,
        data: null,
        error: { code: "57014", message: "statement timeout" },
      });

      await expect(fetchCatalogModels({ page: 2 })).rejects.toThrow(
        "statement timeout",
      );
    });
  });

  describe("a single model", () => {
    const row = {
      category: { name_en: "Sofas", name_ua: "Дивани", slug: "sofas" },
      cover_image_path: "user-1/model-1/cover.webp",
      creator: {
        avatar_path: "user-1/avatar.webp",
        id: "user-1",
        username: "anna_kovalenko",
      },
      file_size_bytes: 5_000_000,
      id: "model-1",
      polygon_count: 81_000,
      preview_model_path: "user-1/model-1/preview.glb",
      slug: "cloud-sofa",
    };

    function mockModelAnswer(answer: {
      data: typeof row | null;
      error: { message: string } | null;
    }) {
      const query = {
        eq: mocks.modelEqMock,
        maybeSingle: mocks.modelSingleMock,
      };

      mocks.modelSelectMock.mockReturnValue(query);
      mocks.modelEqMock.mockReturnValue(query);
      mocks.modelSingleMock.mockResolvedValue(answer);
    }

    it("comes with its designer, its category and the facts about its file", async () => {
      mockModelAnswer({ data: row, error: null });

      const model = await fetchModelBySlug("cloud-sofa");

      const columns = mocks.modelSelectMock.mock.calls[0][0];
      expect(columns).toContain("creator:profiles!models_creator_id_fkey(id,");
      expect(columns).toContain("category:categories(slug,");
      expect(columns).toContain("file_size_bytes, polygon_count");
      expect(mocks.modelEqMock.mock.calls).toEqual([
        ["slug", "cloud-sofa"],
        ["status", "published"],
      ]);
      expect(model).toEqual({
        ...row,
        cover_image_path:
          "https://example.supabase.co/storage/v1/object/public/model-images/user-1/model-1/cover.webp",
        creator: {
          ...row.creator,
          avatar_path:
            "https://example.supabase.co/storage/v1/object/public/avatars/user-1/avatar.webp",
        },
        // It lies in the private bucket: nobody could open it by its path.
        preview_model_path: null,
      });
    });

    it("is absent when nothing is published at the address", async () => {
      mockModelAnswer({ data: null, error: null });

      expect(await fetchModelBySlug("no-such-model")).toBeNull();
    });

    it("does not pass for absent when the database fails", async () => {
      mockModelAnswer({ data: null, error: { message: "statement timeout" } });

      await expect(fetchModelBySlug("cloud-sofa")).rejects.toThrow(
        "statement timeout",
      );
    });
  });
});
