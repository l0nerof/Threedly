import { fetchModelBySlug } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import { localizedName } from "@/src/business/utils/categories";
import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { Skeleton } from "@/src/shared/components/Skeleton";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense, cache } from "react";
import ModelBreadcrumbs from "./components/ModelBreadcrumbs";
import ModelFiles from "./components/ModelFiles";
import ModelHero from "./components/ModelHero";
import RelatedModels, {
  RelatedModelsSkeleton,
} from "./components/RelatedModels";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/** Read once for the page and its metadata. */
const getModel = cache(fetchModelBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isLocaleCode(locale)) {
    return {};
  }

  const [t, model] = await Promise.all([
    getTranslations({ locale, namespace: "ModelPage" }),
    getModel(slug),
  ]);

  if (!model) {
    return { title: t("notFound.title") };
  }

  const { title, description } = localizedModelText(model, locale);

  return {
    title: t("metadata.title", { title }),
    description: description || t("metadata.description", { title }),
  };
}

export default async function ModelPage({ params }: Props) {
  const { locale, slug } = await params;

  if (!isLocaleCode(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const model = await getModel(slug);

  // Before anything is streamed, or the answer would be 200 instead of 404.
  if (!model) {
    notFound();
  }

  return (
    <div className="container flex flex-col gap-16 pt-20 pb-24 sm:gap-20 sm:pt-24">
      <div className="flex flex-col gap-2">
        <ModelBreadcrumbs
          category={{
            slug: model.category.slug,
            name: localizedName(model.category, locale),
          }}
          title={localizedModelText(model, locale).title}
        />
        <ModelHero
          model={model}
          locale={locale}
          files={
            <Suspense fallback={<Skeleton className="h-16 rounded-3xl" />}>
              <ModelFiles
                modelId={model.id}
                minimumPlan={model.minimum_plan}
                locale={locale}
              />
            </Suspense>
          }
        />
      </div>

      <Suspense fallback={<RelatedModelsSkeleton />}>
        <RelatedModels model={model} locale={locale} />
      </Suspense>
    </div>
  );
}
