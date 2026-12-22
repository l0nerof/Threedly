import en from "@/messages/en.json";
import ua from "@/messages/ua.json";
import ModelBreadcrumbs from "@/src/app/[locale]/(main-pages)/catalog/[slug]/components/ModelBreadcrumbs";
import ModelHero from "@/src/app/[locale]/(main-pages)/catalog/[slug]/components/ModelHero";
import RelatedModels from "@/src/app/[locale]/(main-pages)/catalog/[slug]/components/RelatedModels";
import ModelPage, {
  generateMetadata,
} from "@/src/app/[locale]/(main-pages)/catalog/[slug]/page";
import { LocaleCode } from "@/src/business/constants/localization";
import type { ModelDetails } from "@/src/business/types/catalog";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { vi } from "vitest";
import {
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
  within,
} from "../fixtures";
import { downloadActionMock } from "../mocks/model-download-ui";

const mocks = vi.hoisted(() => ({
  fetchCatalogModels: vi.fn(),
  fetchModelBySlug: vi.fn(),
  notFound: vi.fn(),
}));

vi.mock("@/src/app/[locale]/(main-pages)/catalog/actions", () => ({
  fetchCatalogModels: mocks.fetchCatalogModels,
  fetchModelBySlug: mocks.fetchModelBySlug,
}));

vi.mock(
  "@/src/app/[locale]/(main-pages)/catalog/download-actions",
  async () => {
    const { downloadActionMock } = await import("../mocks/model-download-ui");
    return { downloadModelAction: downloadActionMock };
  },
);

vi.mock("@/src/business/utils/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
}));

// The files have a spec of their own.
vi.mock("@/src/business/utils/supabase/modelFiles", () => ({
  fetchPublicModelFiles: vi.fn(),
}));

vi.mock("next/navigation", async () => ({
  ...(
    await import("../mocks/model-download-ui")
  ).createDownloadNavigationMock(),
  notFound: mocks.notFound,
}));

vi.mock("next-intl/server", async () =>
  (await import("../mocks/intl-server")).createIntlServerMock(),
);

const model: ModelDetails = {
  category: { name_en: "Sofas", name_ua: "Дивани", slug: "sofas" },
  cover_image_path: "/cover.webp",
  creator: { avatar_path: null, id: "designer-1", username: "anna_kovalenko" },
  description_en: "Soft sofa for premium interiors.",
  description_ua: "М\u02BCякий диван для преміальних інтер\u02BCєрів.",
  download_count: 1234,
  file_format: "fbx",
  file_size_bytes: 1_843_200,
  id: "model-1",
  is_featured: true,
  minimum_plan: "max",
  polygon_count: 48_000,
  published_at: "2026-05-01T10:00:00.000Z",
  slug: "cloud-sofa",
  title_en: "Cloud Sofa",
  title_ua: "Диван-хмара",
};

const params = Promise.resolve({ locale: "en", slug: model.slug });

function show(ui: ReactNode, locale = LocaleCode.English) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <NextIntlClientProvider
        locale={locale}
        messages={locale === LocaleCode.Ukrainian ? ua : en}
      >
        {ui}
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
}

/** What the clay labels say, by their names. */
function facts() {
  const texts = (role: "definition" | "term") =>
    screen
      .getAllByRole(role)
      .map((element) => String(element.textContent).replace(/\s/g, " "));
  const values = texts("definition");

  return Object.fromEntries(
    texts("term").map((name, index) => [name, values[index]]),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.notFound.mockImplementation(() => {
    throw new Error("NEXT_NOT_FOUND");
  });
  downloadActionMock.mockResolvedValue({ ok: false, error: "unauthorized" });
});

describe("the model's page", () => {
  it("shows the model and its facts in the reader's language", () => {
    show(
      <ModelHero model={model} locale={LocaleCode.Ukrainian} files={null} />,
      LocaleCode.Ukrainian,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Диван-хмара" }),
    ).toBeTruthy();
    expect(
      screen.getByText("М\u2019який диван для преміальних інтер\u2019єрів."),
    ).toBeTruthy();
    expect(facts()).toEqual({
      Формат: "FBX",
      "Розмір файлу": "1,8 МБ",
      Полігони: "48 000",
      Категорія: "Дивани",
      Завантажень: "1 234",
      Оновлено: "трав. 2026 р.",
    });
  });

  it("leaves out what is not known", () => {
    show(
      <ModelHero
        model={{
          ...model,
          creator: null,
          file_format: null,
          file_size_bytes: null,
          polygon_count: null,
          published_at: null,
        }}
        locale={LocaleCode.English}
        files={null}
      />,
    );

    expect(facts()).toEqual({ Category: "Sofas", Downloads: "1,234" });
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button", { name: "Download" })).toBeTruthy();
  });

  it("downloads the model, naming its format and size, and has no 3D preview yet", async () => {
    show(<ModelHero model={model} locale={LocaleCode.English} files={null} />);
    expect(screen.getByRole("button", { name: "Preview" })).toHaveProperty(
      "disabled",
      true,
    );

    fireEvent.click(
      screen.getByRole("button", { name: /^Download FBX · 1\.8\sMB$/ }),
    );

    await waitFor(() =>
      expect(downloadActionMock).toHaveBeenCalledWith({ modelId: model.id }),
    );
  });

  it("leads to its designer and lets the way back lead here", () => {
    show(<ModelHero model={model} locale={LocaleCode.English} files={null} />);

    expect(
      screen
        .getByRole("link", { name: /@anna_kovalenko/ })
        .getAttribute("href"),
    ).toBe("/en/designers/anna_kovalenko?from=/catalog/cloud-sofa");
  });

  it("leads back to the catalog and to the model's category", () => {
    show(
      <ModelBreadcrumbs
        category={{ name: "Sofas", slug: "sofas" }}
        title="Cloud Sofa"
      />,
    );

    const crumbs = within(
      screen.getByRole("navigation", { name: "You are here" }),
    );
    expect(
      crumbs
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Catalog", "/en/catalog"],
      ["Sofas", "/en/catalog?category=sofas"],
    ]);
    expect(crumbs.getByText("Cloud Sofa").getAttribute("aria-current")).toBe(
      "page",
    );
  });

  describe("related models", () => {
    const inCategory = (...ids: string[]) =>
      mocks.fetchCatalogModels.mockResolvedValue({
        models: ids.map((id) => ({ ...model, id, title_en: id })),
        page: 1,
        totalCount: ids.length,
      });
    const related = () => RelatedModels({ model, locale: LocaleCode.English });

    it("are four others of the same category", async () => {
      inCategory("First", "Second", model.id, "Third", "Fourth", "Fifth");

      show(await related());

      expect(mocks.fetchCatalogModels).toHaveBeenCalledWith({
        page: 1,
        categories: ["sofas"],
      });
      expect(
        screen
          .getAllByRole("heading", { level: 3 })
          .map((heading) => heading.textContent),
      ).toEqual(["First", "Second", "Third", "Fourth"]);
      expect(
        screen.getByRole("link", { name: "All Sofas" }).getAttribute("href"),
      ).toBe("/en/catalog?category=sofas");
    });

    it("have no section when the model is the only one", async () => {
      inCategory(model.id);

      expect(await related()).toBeNull();
    });

    it("do not break the page when they cannot be read", async () => {
      const error = new Error("statement timeout");
      const logged = vi.spyOn(console, "error").mockImplementation(() => {});
      mocks.fetchCatalogModels.mockRejectedValue(error);

      expect(await related()).toBeNull();
      expect(logged).toHaveBeenCalledWith(expect.any(String), error);
    });
  });

  it.each([
    [
      "its own words",
      model,
      {
        title: "Cloud Sofa - 3D model on Threedly",
        description: "Soft sofa for premium interiors.",
      },
    ],
    [
      "general words when it has no description",
      { ...model, description_en: null },
      {
        title: "Cloud Sofa - 3D model on Threedly",
        description:
          "Cloud Sofa, a 3D model in the Threedly catalog: format, file size and access terms.",
      },
    ],
    ["what happened", null, { title: "There is no such model" }],
  ])("tells browsers and search engines %s", async (_, answer, expected) => {
    mocks.fetchModelBySlug.mockResolvedValue(answer);

    expect(await generateMetadata({ params })).toEqual(expected);
  });

  it("answers that there is no such model before anything is sent", async () => {
    mocks.fetchModelBySlug.mockResolvedValue(null);

    await expect(ModelPage({ params })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("does not call a model missing when it could not be read", async () => {
    mocks.fetchModelBySlug.mockRejectedValue(new Error("statement timeout"));

    await expect(ModelPage({ params })).rejects.toThrow("statement timeout");
    expect(mocks.notFound).not.toHaveBeenCalled();
  });
});
