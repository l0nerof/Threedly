import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import ModelAuthor from "@/src/business/components/ModelAuthor";
import ModelDetailHero from "@/src/business/components/ModelDetailHero";
import ModelDownload from "@/src/business/components/ModelDownload";
import ModelMedia from "@/src/business/components/ModelMedia";
import ModelSpecs from "@/src/business/components/ModelSpecs";
import { LocaleCode } from "@/src/business/constants/localization";
import type { ModelDetails } from "@/src/business/types/catalog";
import { localizedName } from "@/src/business/utils/categories";
import { intlLocale } from "@/src/business/utils/intlLocale";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { modelFacts } from "@/src/business/utils/modelFacts";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import ModelBreadcrumbs from "../ModelBreadcrumbs";

type ModelHeroProps = {
  model: ModelDetails;
  locale: LocaleCode;
  files: ReactNode;
};

function ModelHero({ model, locale, files }: ModelHeroProps) {
  const t = useTranslations("ModelPage");
  const { title, description } = localizedModelText(model, locale);
  const { creator } = model;
  const facts = modelFacts(model, locale);

  return (
    <ModelDetailHero
      title={title}
      description={description}
      plan={model.minimum_plan}
      mediaClassName="lg:sticky lg:top-14 lg:h-[calc(100svh-3.5rem)] lg:min-h-112"
      path={
        <ModelBreadcrumbs
          category={{
            slug: model.category.slug,
            name: localizedName(model.category, locale),
          }}
        />
      }
      media={
        <ModelMedia
          model={model}
          title={title}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 70vw, 100vw"
        />
      }
      files={files}
    >
      {creator && (
        <ModelAuthor
          creator={creator}
          caption={t("designerModels")}
          href={`/designers/${creator.username}?from=/catalog/${model.slug}`}
          action={<FollowDesignerButton designerId={creator.id} />}
        />
      )}

      <ModelDownload model={model} facts={facts} />

      <ModelSpecs
        specs={{
          ...facts,
          category: localizedName(model.category, locale),
          downloads: model.download_count.toLocaleString(intlLocale(locale)),
          updated:
            model.published_at &&
            new Intl.DateTimeFormat(intlLocale(locale), {
              month: "short",
              year: "numeric",
            }).format(new Date(model.published_at)),
        }}
      />
    </ModelDetailHero>
  );
}

export default ModelHero;
