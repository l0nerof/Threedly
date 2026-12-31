"use client";

import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import ModelCardShell from "@/src/business/components/ModelCardShell";
import ModelCover from "@/src/business/components/ModelCover";
import QuickView from "@/src/business/components/QuickView";
import { DARK_CLAY_WELLS } from "@/src/business/constants/clay";
import type { CatalogModel } from "@/src/business/types/catalog";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { pickClay } from "@/src/business/utils/pickClay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { DownloadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

type ModelCardProps = {
  /** "eager" for the cards that a page opens with. */
  imageLoading?: "eager" | "lazy";
  imageSizes?: string;
  model: CatalogModel;
  titleHeadingLevel?: 2 | 3;
};

// Words with icons from 19rem on, words alone from 13.25rem. Only a phone, with
// two cards in a row, leaves the buttons with their icons.
const ACTIONS =
  "@min-[13.25rem]/model-card:grid-cols-[auto_minmax(0,1fr)] @min-[19rem]/model-card:grid-cols-2 @min-[13.25rem]/model-card:@max-[19rem]/model-card:*:has-[>svg]:px-2 @min-[13.25rem]/model-card:@max-[19rem]/model-card:[&_svg]:hidden";
const ACTION_LABEL = "hidden truncate @min-[13.25rem]/model-card:inline";

function ModelCard({
  imageLoading,
  imageSizes = "(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 33vw",
  model,
  titleHeadingLevel,
}: ModelCardProps) {
  const locale = useLocale();
  const t = useTranslations("Catalog.resultsArea.modelCard");
  const { title } = localizedModelText(model, locale);

  return (
    <div className="@container/model-card h-full">
      <ModelCardShell
        title={title}
        titleHeadingLevel={titleHeadingLevel}
        href={`/catalog/${model.slug}`}
        plan={model.minimum_plan}
        planLabel={t(`planBadge.${model.minimum_plan}`)}
        formatLabel={model.file_format}
        meta={
          <>
            <span
              aria-hidden
              className="flex items-center gap-1 @2xs/model-card:hidden"
            >
              <DownloadIcon className="size-4" />
              {model.download_count}
            </span>
            <span className="sr-only @2xs/model-card:not-sr-only">
              {t("downloads", {
                count: model.download_count,
                form: pluralForm(model.download_count, locale),
              })}
            </span>
          </>
        }
        className="h-full"
        mediaClassName={pickClay(DARK_CLAY_WELLS, model.slug)}
        media={
          <>
            <ModelCover
              src={model.cover_image_path}
              alt={title}
              loading={imageLoading}
              sizes={imageSizes}
              previewUrl={model.preview_model_path}
            />
            <FavoriteModelButton
              modelId={model.id}
              className="absolute top-2 right-2 z-20"
            />
          </>
        }
        actionsClassName={ACTIONS}
        actions={
          <>
            <QuickView model={model} labelClassName={ACTION_LABEL} />
            <DownloadModelButton
              modelId={model.id}
              minimumPlan={model.minimum_plan}
              variant="outline"
              labelClassName={ACTION_LABEL}
            />
          </>
        }
      />
    </div>
  );
}

export default ModelCard;
