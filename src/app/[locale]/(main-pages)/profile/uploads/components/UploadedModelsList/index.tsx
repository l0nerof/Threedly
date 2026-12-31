"use client";

import { ClayHeapArt } from "@/src/business/components/ClayArt";
import ClayNote from "@/src/business/components/ClayNote";
import { ListMessage } from "@/src/business/components/ListPage/ListMessage";
import ModelsPagination from "@/src/business/components/ModelsPagination";
import { UPLOADS_PAGE_SIZE } from "@/src/business/constants/profileConfig";
import { useFavoritesUser } from "@/src/business/hooks/useFavoritesSession";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type {
  ModelManagementRow,
  OwnedModelsPage,
} from "@/src/business/types/modelManagement";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { resolveModelCoverImageUrl } from "@/src/business/utils/modelUpload";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useId } from "react";
import ModelManagementActions from "../ModelManagementActions";
import { UploadRow } from "../UploadRow";

const STATUS_TONES: Record<ModelManagementRow["status"], string> = {
  draft: "bg-tone-yellow",
  published: "bg-tone-green",
  archived: "bg-muted",
};

export default function UploadedModelsList({
  page,
  categoryGroups,
}: {
  page: Omit<OwnedModelsPage, "categoryGroups">;
  categoryGroups: CategoryGroupOption[] | null;
}) {
  const t = useTranslations("Profile.uploads");
  const locale = useLocale();
  const identity = useFavoritesUser();
  const texts = {
    list: useTranslations("List"),
    models: useTranslations("Catalog.resultsArea"),
  };
  const id = useId();
  const isOwner = identity.data === page.profileId;

  const renderModel = (model: ModelManagementRow) => {
    const title = locale === "ua" ? model.title_ua : model.title_en;

    return (
      <UploadRow
        titleId={`${id}-${model.id}`}
        title={
          model.status === "published" && !model.deletion_pending ? (
            <Link
              href={`/catalog/${model.slug}`}
              className="hover:decoration-primary focus-visible:ring-ring/50 relative inline-block rounded-md underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 outline-none after:absolute after:-inset-x-2 after:-inset-y-3 focus-visible:ring-[3px]"
            >
              {title}
            </Link>
          ) : (
            title
          )
        }
        picture={
          <Image
            src={resolveModelCoverImageUrl(model.cover_image_path)}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        }
        status={{
          label: t(`status.${model.status}`),
          tone: STATUS_TONES[model.status],
        }}
        details={
          <>
            <span>
              {model.file_format?.toUpperCase() ?? t("list.unknownFormat")}
            </span>
            <span>
              {model.file_size_bytes === null
                ? t("list.unknownSize")
                : formatFileSize(model.file_size_bytes, locale)}
            </span>
          </>
        }
      >
        <ModelManagementActions
          key={`${model.updated_at}:${model.status}:${model.deletion_pending}:${page.canUpload}`}
          model={model}
          ownerId={page.profileId}
          canUpload={page.canUpload}
          categoryGroups={categoryGroups}
        />
      </UploadRow>
    );
  };

  if (!isOwner) {
    const isChecking = identity.isPending || identity.isFetching;

    return (
      <div className="flex flex-col items-start gap-3">
        <ClayNote tone="info">
          {t(
            isChecking
              ? "management.sessionChecking"
              : "management.sessionUnavailable",
          )}
        </ClayNote>
        {!identity.isFetching && (
          <Button variant="outline" onClick={() => void identity.refetch()}>
            {t("management.retry")}
          </Button>
        )}
      </div>
    );
  }

  if (page.models.length === 0) {
    return (
      <section
        tabIndex={-1}
        aria-label={t("list.title")}
        className="outline-none"
      >
        <ListMessage
          art={
            <div className="h-32">
              <ClayHeapArt className="text-chart-4" />
            </div>
          }
          title={t("empty.title")}
          description={page.canUpload ? t("empty.description") : undefined}
        />
      </section>
    );
  }

  return (
    <section
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-4 outline-none"
    >
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-title`} className="text-2xl">
          {t("list.title")}
        </h2>
        <p className="text-muted-foreground">{t("list.description")}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {page.models.map((model) => (
          <li key={model.id}>{renderModel(model)}</li>
        ))}
      </ul>
      <ModelsPagination
        currentPage={page.currentPage}
        totalPages={page.totalPages}
        pageOfLabel={texts.models("pageOf", {
          from: (page.currentPage - 1) * UPLOADS_PAGE_SIZE + 1,
          to: Math.min(page.currentPage * UPLOADS_PAGE_SIZE, page.totalCount),
          total: page.totalCount,
          form: pluralForm(page.totalCount, locale),
        })}
        previousPageLabel={texts.list("previousPage")}
        nextPageLabel={texts.list("nextPage")}
      />
    </section>
  );
}
