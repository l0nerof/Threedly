import { fetchCatalogModels } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import ModelCard from "@/src/business/components/ModelCard";
import ModelCardSkeleton from "@/src/business/components/ModelCardSkeleton";
import { LocaleCode } from "@/src/business/constants/localization";
import type { CatalogModel, ModelDetails } from "@/src/business/types/catalog";
import { localizedName } from "@/src/business/utils/categories";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { ArrowRight } from "lucide-react";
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
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-2xl sm:text-4xl">{t("title")}</h2>
        {category && (
          <Button asChild variant="outline">
            <Link href={`/catalog?category=${category.slug}`}>
              {t("viewAll", { category: category.name })}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 xl:gap-6">
        {children}
      </div>
    </section>
  );
}

export default RelatedModels;
