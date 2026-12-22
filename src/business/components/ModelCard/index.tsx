"use client";

import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import ModelCardShell from "@/src/business/components/ModelCardShell";
import { DARK_CLAY_WELLS } from "@/src/business/constants/clay";
import type { CatalogModel } from "@/src/business/types/catalog";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { pickClay } from "@/src/business/utils/pickClay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { DownloadIcon, ScanEye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { CSSProperties } from "react";

type ModelCardProps = {
  className?: string;
  /** "eager" for the cards that a page opens with. */
  imageLoading?: "eager" | "lazy";
  imageSizes?: string;
  model: CatalogModel;
  style?: CSSProperties;
  titleHeadingLevel?: 2 | 3;
};

/** Below 18rem wide the card shows its count and its buttons as icons. */
function ModelCard({
  className,
  imageLoading,
  imageSizes = "(max-width: 768px) 100vw, (max-width: 1400px) 50vw, 33vw",
  model,
  style,
  titleHeadingLevel,
}: ModelCardProps) {
  const locale = useLocale();
  const t = useTranslations("Catalog.resultsArea.modelCard");
  const { title } = localizedModelText(model, locale);
  const previewLabel = t("previewButton");

  return (
    <div
      className={cn("@container/model-card h-full", className)}
      style={style}
    >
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
            <Image
              src={model.cover_image_path}
              alt={title}
              fill
              loading={imageLoading}
              className="ease-spring object-cover transition-[scale,rotate] duration-500 motion-safe:group-hover/card:scale-105 motion-safe:group-hover/card:-rotate-1"
              sizes={imageSizes}
            />
            <FavoriteModelButton
              modelId={model.id}
              className="absolute top-2 right-2 z-20"
            />
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled
              aria-label={previewLabel}
            >
              <ScanEye className="size-4" aria-hidden />
              <span className="hidden @2xs/model-card:inline">
                {previewLabel}
              </span>
            </Button>
            <DownloadModelButton
              modelId={model.id}
              variant="outline"
              labelClassName="hidden @2xs/model-card:inline"
            />
          </>
        }
      />
    </div>
  );
}

export default ModelCard;
