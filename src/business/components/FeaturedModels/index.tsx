import ModelCard from "@/src/business/components/ModelCard";
import SectionHeading from "@/src/business/components/SectionHeading";
import { fetchFeaturedModels } from "@/src/business/queries/featuredModels";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { cn } from "@/src/shared/utils/cn";
import { getTranslations } from "next-intl/server";

/** Cards in a row on a wide screen. */
const ROW_SIZE = 4;

/** Whole rows only: with fewer models than one there is no such section. */
async function FeaturedModels() {
  const [t, models] = await Promise.all([
    getTranslations("FeaturedModels"),
    loadOrNull("featured models", fetchFeaturedModels()),
  ]);
  const featured = models?.slice(0, models.length - (models.length % ROW_SIZE));

  if (!featured?.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-title"
      className="container flex flex-col gap-5 pt-0! sm:pt-0!"
    >
      <SectionHeading
        id="featured-title"
        title={t("title")}
        link={{ href: "/catalog", label: t("viewAll") }}
      />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 xl:gap-6">
        {featured.map((model, index) => (
          <li
            key={model.id}
            data-land
            // On a phone one row of the wide screen is two already.
            className={cn(index >= ROW_SIZE && "max-md:hidden")}
          >
            <ModelCard
              model={model}
              imageSizes="(min-width: 1400px) 330px, (min-width: 768px) 25vw, 50vw"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default FeaturedModels;
