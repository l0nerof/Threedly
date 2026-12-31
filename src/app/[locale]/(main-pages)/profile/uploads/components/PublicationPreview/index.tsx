"use client";

import { fetchPublicationDraftAction } from "@/src/app/[locale]/(main-pages)/profile/uploads/draft-actions";
import { fetchPublicationPreviewAuthorAction } from "@/src/app/[locale]/(main-pages)/profile/uploads/preview-actions";
import ModelAuthor from "@/src/business/components/ModelAuthor";
import ModelDetailHero from "@/src/business/components/ModelDetailHero";
import ModelDownloadPanel from "@/src/business/components/ModelDownloadPanel";
import ModelFileList from "@/src/business/components/ModelFileList";
import ModelSpecs from "@/src/business/components/ModelSpecs";
import { CLAY_TONES } from "@/src/business/constants/clay";
import type { usePublicationEditor } from "@/src/business/hooks/usePublicationEditor";
import { favoritesQueryKeys } from "@/src/business/queries/favorites";
import type { PublicationPreviewSnapshot } from "@/src/business/types/modelPublicationPreview";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { PublicationEditorRequestError } from "@/src/business/utils/modelPublicationEditor";
import {
  awaitPublicationPreview,
  publicationPreviewAuthor,
  publicationPreviewCover,
  publicationPreviewSnapshot,
} from "@/src/business/utils/modelPublicationPreview";
import { Button } from "@/src/shared/components/Button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/src/shared/components/Sheet";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download, Eye, ImageOff } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

type Snapshot = PublicationPreviewSnapshot & { localCoverUrl: string | null };
type Props = {
  editor: ReturnType<typeof usePublicationEditor>;
  ownerId: string;
};

const pressedClassName =
  "aria-pressed:bg-muted aria-pressed:inset-shadow-pressed aria-pressed:shadow-none";

export default function PublicationPreview({ editor, ownerId }: Props) {
  const t = useTranslations("Profile.uploads.editor.preview");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const coverUrl = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (coverUrl.current) URL.revokeObjectURL(coverUrl.current);
    },
    [],
  );
  function changeOpen(open: boolean) {
    if (coverUrl.current) URL.revokeObjectURL(coverUrl.current);
    coverUrl.current = null;
    if (!open) return setSnapshot(null);
    const current = publicationPreviewSnapshot(
      editor.form.getValues(),
      editor.files,
      editor.saved,
    );
    if (current.coverFile)
      coverUrl.current = URL.createObjectURL(current.coverFile);
    setSnapshot({ ...current, localCoverUrl: coverUrl.current });
  }
  return (
    <Sheet open={snapshot !== null} onOpenChange={changeOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={!!editor.pending || editor.gone}
        >
          <Eye aria-hidden />
          {t("open")}
        </Button>
      </SheetTrigger>
      <SheetContent
        showCloseButton={false}
        className="bg-background w-full gap-0 overflow-y-auto rounded-none border-0 motion-reduce:animate-none motion-reduce:transition-none sm:max-w-none"
      >
        <SheetHeader className="bg-background sticky top-0 z-10 gap-3 border-b p-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <SheetClose asChild>
              <Button type="button" variant="outline">
                <ArrowLeft aria-hidden />
                {t("close")}
              </Button>
            </SheetClose>
            <SheetTitle>{t("title")}</SheetTitle>
          </div>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        {snapshot && <PreviewContent snapshot={snapshot} ownerId={ownerId} />}
      </SheetContent>
    </Sheet>
  );
}

function PreviewContent({
  snapshot,
  ownerId,
}: {
  snapshot: Snapshot;
  ownerId: string;
}) {
  const t = useTranslations("Profile.uploads.editor.preview");
  const files = useTranslations("ModelPage.files");
  const downloads = useTranslations("Downloads");
  const locale = useLocale();
  const [language, setLanguage] = useState<"ua" | "en">(
    locale === "ua" ? "ua" : "en",
  );
  const [imageFailed, setImageFailed] = useState(false);
  const client = useQueryClient();
  const sessionRevision = client.getQueryData<number>(
    favoritesQueryKeys.sessionRevision(),
  );
  const instance = useId();
  function checkSession() {
    if (
      client.getQueryData(favoritesQueryKeys.currentUser()) !== ownerId ||
      client.getQueryData(favoritesQueryKeys.sessionRevision()) !==
        sessionRevision
    )
      throw new PublicationEditorRequestError("session_changed");
  }
  const author = useQuery({
    queryKey: [
      "publication-preview-author",
      ownerId,
      sessionRevision,
      instance,
    ],
    queryFn: async ({ signal }) => {
      checkSession();
      const value = await awaitPublicationPreview(
        fetchPublicationPreviewAuthorAction({ ownerId }),
        signal,
      );
      checkSession();
      return publicationPreviewAuthor(value, ownerId);
    },
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const cover = useQuery({
    queryKey: ["publication-preview-cover", ownerId, sessionRevision, instance],
    enabled: snapshot.savedCover !== null,
    queryFn: async ({ signal }) => {
      checkSession();
      if (!snapshot.savedCover)
        throw new PublicationEditorRequestError("file_unavailable");
      const value = await awaitPublicationPreview(
        fetchPublicationDraftAction({ draftId: snapshot.savedCover.draftId }),
        signal,
      );
      checkSession();
      return publicationPreviewCover(value, ownerId, snapshot.savedCover);
    },
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const { metadata, source } = snapshot;
  const title =
    (language === "ua" ? metadata.titleUa : metadata.titleEn).trim() ||
    t("emptyTitle");
  const description =
    language === "ua" ? metadata.descriptionUa : metadata.descriptionEn;
  const imageUrl = snapshot.localCoverUrl ?? cover.data;
  const unavailable = cover.isError || imageFailed;
  return (
    <div className="container flex flex-col gap-6 py-8">
      <div
        role="group"
        aria-label={t("language")}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-muted-foreground mr-2 text-sm">
          {t("language")}
        </span>
        <Button
          type="button"
          variant="outline"
          className={pressedClassName}
          aria-pressed={language === "ua"}
          onClick={() => setLanguage("ua")}
        >
          Українська
        </Button>
        <Button
          type="button"
          variant="outline"
          className={pressedClassName}
          aria-pressed={language === "en"}
          onClick={() => setLanguage("en")}
        >
          English
        </Button>
      </div>
      <ModelDetailHero
        title={title}
        description={description?.trim() || t("emptyDescription")}
        plan={metadata.minimumPlan}
        media={
          imageUrl && !unavailable ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 60vw"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <ImageOff className="text-muted-foreground size-10" aria-hidden />
              <p
                role={unavailable ? "alert" : "status"}
                className="text-muted-foreground text-sm"
              >
                {t(
                  unavailable
                    ? "coverError"
                    : snapshot.savedCover
                      ? "coverLoading"
                      : "emptyCover",
                )}
              </p>
              {unavailable && snapshot.savedCover && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={cover.isFetching}
                  onClick={async () => {
                    const result = await cover.refetch();
                    if (!result.isError) setImageFailed(false);
                  }}
                >
                  {t("retryCover")}
                </Button>
              )}
            </div>
          )
        }
        files={
          source ? (
            <ModelFileList
              files={[source]}
              locale={language}
              primaryLabel={files("primary")}
              getKey={(file) => file.file_name}
              renderAction={() => null}
            />
          ) : (
            <p className="text-muted-foreground">{t("emptySource")}</p>
          )
        }
      >
        {author.data && !author.isError ? (
          <ModelAuthor
            creator={author.data}
            caption={t("profileUnavailable")}
          />
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p
              role={author.isError ? "alert" : "status"}
              className="text-muted-foreground text-sm"
            >
              {t(author.isError ? "authorError" : "authorLoading")}
            </p>
            {author.isError && (
              <Button
                type="button"
                variant="outline"
                disabled={author.isFetching}
                onClick={() => void author.refetch()}
              >
                {t("retryAuthor")}
              </Button>
            )}
          </div>
        )}

        <ModelDownloadPanel
          note={downloads("note.access", { plan: metadata.minimumPlan })}
        >
          <Button
            type="button"
            size="lg"
            disabled
            className="h-auto min-h-12 w-full py-2 text-balance whitespace-normal has-[>svg]:px-2"
          >
            <Download className="size-5" aria-hidden />
            {t("downloadUnavailable")}
          </Button>
        </ModelDownloadPanel>

        {source && (
          <ModelSpecs
            clay={CLAY_TONES[0]}
            specs={{
              format: source.format.toUpperCase(),
              size: formatFileSize(source.file_size_bytes, language),
            }}
          />
        )}
        <p className="text-muted-foreground text-sm">{t("unpublished")}</p>
      </ModelDetailHero>
    </div>
  );
}
