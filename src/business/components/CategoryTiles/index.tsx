import { ClayHeapArt } from "@/src/business/components/ClayArt";
import ClayPicture from "@/src/business/components/ClayPicture";
import SectionHeading from "@/src/business/components/SectionHeading";
import {
  CATEGORY_CLAYS,
  CLAY_TONES,
  PEBBLE_CLAYS,
} from "@/src/business/constants/clay";
import type { LocaleCode } from "@/src/business/constants/localization";
import { fetchCategoriesWithModels } from "@/src/business/queries/categories";
import { localizedName } from "@/src/business/utils/categories";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { pickClay } from "@/src/business/utils/pickClay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

/** Two rows on a wide screen. */
const CATEGORY_TILES_COUNT = 8;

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
    <section aria-labelledby="categories-title" className="flex flex-col gap-5">
      <SectionHeading
        id="categories-title"
        title={t("title")}
        link={{ href: "/catalog", label: t("viewAll") }}
      />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {categories.slice(0, CATEGORY_TILES_COUNT).map((category) => {
          const { modelsCount, slug } = category;
          const clay = CATEGORY_CLAYS[slug];

          return (
            <li key={slug} data-land>
              <Link
                href={`/catalog?category=${slug}`}
                className={cn(
                  "group/tile inset-shadow-puff ease-spring motion-safe:hover:animate-clay-squish focus-visible:ring-ring/50 relative flex h-full origin-bottom flex-col rounded-3xl p-1.5 pb-4 shadow-xs transition-[translate,rotate,scale,box-shadow] duration-450 outline-none hover:shadow-lg focus-visible:ring-[3px] active:scale-98 active:duration-100 active:ease-out motion-safe:hover:-translate-y-1.5 motion-safe:hover:-rotate-1 sm:rounded-4xl sm:p-2 sm:pb-5",
                  clay?.tone ?? pickClay(CLAY_TONES, slug),
                )}
              >
                <span className="bg-surface/50 dark:bg-clay-shade/25 relative aspect-square overflow-hidden rounded-2xl sm:rounded-3xl">
                  <span className="ease-spring absolute inset-0 transition-[scale,rotate] duration-500 motion-safe:group-hover/tile:scale-105 motion-safe:group-hover/tile:-rotate-2">
                    {clay ? (
                      <ClayPicture
                        figure={clay.tileFigure}
                        sizes="(min-width: 1400px) 325px, (min-width: 768px) 25vw, 50vw"
                      />
                    ) : (
                      <ClayHeapArt
                        className={cn(
                          pickClay(PEBBLE_CLAYS, slug),
                          "dark:text-foreground",
                        )}
                      />
                    )}
                  </span>
                </span>
                <span className="flex flex-col gap-0.5 px-2 pt-3">
                  <span className="text-lg leading-tight font-extrabold tracking-tight wrap-anywhere max-[360px]:text-base sm:text-2xl md:text-lg lg:text-2xl">
                    {localizedName(category, locale)}
                  </span>
                  <span className="text-sm sm:text-base">
                    {catalogT("count", {
                      count: modelsCount,
                      form: pluralForm(modelsCount, locale),
                    })}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="bg-surface/70 ease-spring absolute top-3.5 right-3.5 grid size-9 place-items-center rounded-full transition-[rotate] duration-450 motion-safe:group-hover/tile:rotate-45 sm:top-4.5 sm:right-4.5 sm:size-10"
                >
                  <ArrowUpRight className="size-5" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default CategoryTiles;
