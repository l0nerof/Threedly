import RenderRegion from "@/src/business/components/RenderRegion";
import SectionHeading from "@/src/business/components/SectionHeading";
import type { LocaleCode } from "@/src/business/constants/localization";
import {
  CATALOG_SCENE,
  CATEGORY_SCENES,
} from "@/src/business/constants/scenes";
import { fetchCategoriesWithModels } from "@/src/business/queries/categories";
import { localizedName } from "@/src/business/utils/categories";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

/** Three rows on a wide screen. */
const CATEGORY_TILES_COUNT = 6;

type CategoryTilesProps = {
  locale: LocaleCode;
};

/** The fullest categories. Without any there is no such section. */
async function CategoryTiles({ locale }: CategoryTilesProps) {
  const [t, catalogT, categories] = await Promise.all([
    getTranslations("CategoryTiles"),
    getTranslations("Catalog.resultsArea"),
    loadOrNull("the categories", fetchCategoriesWithModels()),
  ]);

  if (!categories?.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="categories-title"
      className="container flex flex-col gap-5"
    >
      <SectionHeading
        id="categories-title"
        title={t("title")}
        link={{ href: "/catalog", label: t("viewAll") }}
      />
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
        {categories
          .slice(0, CATEGORY_TILES_COUNT)
          .map(({ modelsCount, slug, ...category }) => (
            <li key={slug} data-land>
              <Link
                href={`/catalog?category=${slug}`}
                data-region-track
                className="group/tile bg-surface hover:border-foreground/35 hover:bg-surface-elevated focus-visible:ring-ring/50 flex h-full flex-col overflow-hidden rounded-2xl border transition-colors outline-none focus-visible:ring-3"
              >
                <span className="bg-studio relative block h-40 border-b sm:h-48">
                  <RenderRegion
                    scene={CATEGORY_SCENES[slug] ?? CATALOG_SCENE}
                    sizes="(min-width: 768px) 1400px, 1100px"
                    regionClassName="h-4/5 w-3/7"
                    restX={0.36}
                    className="absolute inset-0"
                  />
                </span>
                <span className="flex items-center gap-3 px-4 py-3.5">
                  <span className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight">
                    {localizedName(category, locale)}
                  </span>
                  <span className="text-muted-foreground font-mono text-sm">
                    {catalogT("count", {
                      count: modelsCount,
                      form: pluralForm(modelsCount, locale),
                    })}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="text-muted-foreground group-hover/tile:text-foreground size-4 transition-[translate,color] motion-safe:group-hover/tile:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}

export default CategoryTiles;
