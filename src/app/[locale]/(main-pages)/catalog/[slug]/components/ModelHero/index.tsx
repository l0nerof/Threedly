import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import DownloadNote from "@/src/business/components/DownloadNote";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import ModelAuthor from "@/src/business/components/ModelAuthor";
import ModelDetailHero from "@/src/business/components/ModelDetailHero";
import ModelDownloadPanel from "@/src/business/components/ModelDownloadPanel";
import ModelSpecs from "@/src/business/components/ModelSpecs";
import ModelViewer from "@/src/business/components/ModelViewer";
import { CLAY_TONES, DARK_CLAY_WELLS } from "@/src/business/constants/clay";
import { LocaleCode } from "@/src/business/constants/localization";
import type { ModelDetails } from "@/src/business/types/catalog";
import { localizedName } from "@/src/business/utils/categories";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { intlLocale } from "@/src/business/utils/intlLocale";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { pickClay } from "@/src/business/utils/pickClay";
import { useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactNode } from "react";

type ModelHeroProps = {
  model: ModelDetails;
  locale: LocaleCode;
  files: ReactNode;
};

function ModelHero({ model, locale, files }: ModelHeroProps) {
  const t = useTranslations("ModelPage");
  const { title, description } = localizedModelText(model, locale);
  const { creator } = model;

  const formatNumber = (value: number) =>
    value.toLocaleString(intlLocale(locale));

  const format = model.file_format?.toUpperCase();
  const cover = (
    <Image
      src={model.cover_image_path}
      alt={title}
      fill
      loading="eager"
      fetchPriority="high"
      className={model.preview_model_path ? "object-contain" : "object-cover"}
      sizes="(min-width: 1400px) 760px, (min-width: 1024px) 56vw, 100vw"
    />
  );
  const size =
    model.file_size_bytes !== null
      ? formatFileSize(model.file_size_bytes, locale)
      : null;

  return (
    <ModelDetailHero
      title={title}
      description={description}
      plan={model.minimum_plan}
      stageClassName={pickClay(DARK_CLAY_WELLS, model.slug)}
      media={
        model.preview_model_path ? (
          <ModelViewer
            title={title}
            source={model.preview_model_path}
            cover={cover}
            className="absolute inset-0"
          />
        ) : (
          cover
        )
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

      <ModelDownloadPanel
        note={
          <DownloadNote modelId={model.id} minimumPlan={model.minimum_plan} />
        }
        favorite={<FavoriteModelButton modelId={model.id} showLabel />}
      >
        <DownloadModelButton
          modelId={model.id}
          minimumPlan={model.minimum_plan}
          details={[format, size].filter(Boolean).join(" · ")}
          size="lg"
          className="h-auto min-h-12 w-full py-2 text-balance whitespace-normal has-[>svg]:px-2"
        />
      </ModelDownloadPanel>

      <ModelSpecs
        clay={pickClay(CLAY_TONES, model.slug)}
        specs={{
          format,
          size,
          polygons:
            model.polygon_count !== null
              ? formatNumber(model.polygon_count)
              : null,
          category: localizedName(model.category, locale),
          downloads: formatNumber(model.download_count),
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
