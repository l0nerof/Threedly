import { fetchCatalogModels } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import ModelCard from "@/src/business/components/ModelCard";
import ModelCardSkeleton from "@/src/business/components/ModelCardSkeleton";
import SectionHeading from "@/src/business/components/SectionHeading";
import { LocaleCode } from "@/src/business/constants/localization";
import type { CatalogModel, ModelDetails } from "@/src/business/types/catalog";
import { localizedName } from "@/src/business/utils/categories";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

const RELATED_MODELS_COUNT = 4;

type RelatedModelsProps = {
  model: Pick<ModelDetails, "category" | "id">;
  locale: LocaleCode;
};

/** Other models of the same category. Without any there is no such section. */
async function RelatedModels({ model, locale }: RelatedModelsProps) {
  const { category } = model;
  let models: CatalogModel[];

  try {
    ({ models } = await fetchCatalogModels({
      page: 1,
      categories: [category.slug],
    }));
  } catch (error) {
    // The model itself is here: not worth breaking the page.
    console.error("Failed to load related models", error);
    return null;
  }

  const related = models
    .filter(({ id }) => id !== model.id)
    .slice(0, RELATED_MODELS_COUNT);

  if (related.length === 0) {
    return null;
  }

  return (
    <RelatedModelsSection
      category={{ slug: category.slug, name: localizedName(category, locale) }}
    >
      {related.map((item) => (
        <ModelCard
          key={item.id}
          model={item}
          imageSizes="(min-width: 1400px) 330px, (min-width: 768px) 25vw, 50vw"
        />
      ))}
    </RelatedModelsSection>
  );
}

export function RelatedModelsSkeleton() {
  return (
    <RelatedModelsSection>
      {Array.from({ length: RELATED_MODELS_COUNT }, (_, index) => (
        <ModelCardSkeleton key={index} />
      ))}
    </RelatedModelsSection>
  );
}

type RelatedModelsSectionProps = {
  category?: { name: string; slug: string };
  children: ReactNode;
};

function RelatedModelsSection({
  category,
  children,
}: RelatedModelsSectionProps) {
  const t = useTranslations("ModelPage.related");

  return (
    <section className="flex flex-col gap-5">
      <SectionHeading
        title={t("title")}
        link={
          category && {
            href: `/catalog?category=${category.slug}`,
            label: t("viewAll", { category: category.name }),
          }
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 xl:gap-6">
        {children}
      </div>
    </section>
  );
}

export default RelatedModels;
