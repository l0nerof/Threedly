"use client";

import ClayNote from "@/src/business/components/ClayNote";
import { useFavoritesUser } from "@/src/business/hooks/useFavoritesSession";
import { usePublicationCover } from "@/src/business/hooks/usePublicationCover";
import { usePublicationEditor } from "@/src/business/hooks/usePublicationEditor";
import { usePublicationModel } from "@/src/business/hooks/usePublicationModel";
import { usePublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { favoritesQueryKeys } from "@/src/business/queries/favorites";
import type { PublicationEditorProps } from "@/src/business/types/modelPublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { useRefuseDroppedFiles } from "@/src/shared/hooks/use-refuse-dropped-files";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import CoverStep from "./CoverStep";
import DetailsStep from "./DetailsStep";
import EditorAside from "./EditorAside";
import EditorDialog from "./EditorDialog";
import EditorHeader from "./EditorHeader";
import type { EditorConfirmation } from "./EditorMessages";
import EditorSteps from "./EditorSteps";
import FileStep from "./FileStep";
import PublishStep from "./PublishStep";
import PublishedPanel from "./PublishedPanel";
import StepNav from "./StepNav";
import StuckPanel from "./StuckPanel";

/** A model on its way to the catalog, in four steps that can go in any order. */
export default function PublicationEditor(props: PublicationEditorProps) {
  const t = useTranslations("Profile.uploads.editor");
  const identity = useFavoritesUser();
  const revision = useQuery({
    queryKey: favoritesQueryKeys.sessionRevision(),
    queryFn: () => 0,
    enabled: false,
    initialData: 0,
  }).data;

  if (identity.data !== props.ownerId) {
    return (
      <section className="flex flex-col gap-7">
        <EditorHeader title={t(props.initial ? "editTitle" : "newTitle")} />
        {identity.isFetching ? (
          <p
            role="status"
            className="text-muted-foreground flex min-h-96 items-center justify-center gap-2.5 font-medium"
          >
            <LoaderCircle
              aria-hidden
              className="size-5 motion-safe:animate-spin"
            />
            {t("sessionChecking")}
          </p>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <ClayNote tone="error">{t("sessionUnavailable")}</ClayNote>
            <Button variant="outline" onClick={() => void identity.refetch()}>
              {t("retry")}
            </Button>
          </div>
        )}
      </section>
    );
  }

  return <EditorContents key={`${props.ownerId}:${revision}`} {...props} />;
}

function EditorContents(props: PublicationEditorProps) {
  const t = useTranslations("Profile.uploads.editor");
  const editor = usePublicationEditor(props);
  const steps = usePublicationSteps(editor);
  const cover = usePublicationCover(editor);
  const model = usePublicationModel(editor, props.ownerId);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [confirmation, setConfirmation] = useState<EditorConfirmation | null>(
    null,
  );
  const { lifecycle, readiness } = editor;

  useRefuseDroppedFiles();

  // The form is gone, and with it the button that was pressed.
  useEffect(() => {
    if (lifecycle === "published") titleRef.current?.focus();
  }, [lifecycle]);

  const dialog = (
    <EditorDialog
      confirmation={confirmation}
      editor={editor}
      onClose={() => setConfirmation(null)}
    />
  );

  if (lifecycle === "published") {
    return (
      <section className="flex flex-col gap-7">
        <EditorHeader ref={titleRef} title={t("publishedTitle")} />
        <PublishedPanel editor={editor} onConfirm={setConfirmation} />
        {dialog}
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-7">
      <EditorHeader title={t(props.initial ? "editTitle" : "newTitle")} />
      {!editor.canUpload && (
        <ClayNote tone="info">{t("noUploadAccess")}</ClayNote>
      )}
      <form
        noValidate
        aria-busy={!!editor.pending}
        onSubmit={editor.form.handleSubmit(
          () => editor.run("save"),
          () => steps.open("details"),
        )}
        className="flex flex-col gap-5"
      >
        {lifecycle === "draft" && (
          <EditorSteps readiness={readiness} steps={steps} />
        )}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_21.5rem]">
          {lifecycle === "draft" ? (
            <div className="flex min-w-0 flex-col gap-4">
              <FileStep editor={editor} model={model} steps={steps} />
              <DetailsStep
                categoryGroups={props.categoryGroups}
                editor={editor}
                steps={steps}
              />
              <CoverStep
                cover={cover}
                editor={editor}
                model={model}
                steps={steps}
              />
              <PublishStep
                categoryGroups={props.categoryGroups}
                editor={editor}
                onConfirm={setConfirmation}
                steps={steps}
              />
              <StepNav readiness={readiness} steps={steps} />
            </div>
          ) : (
            <StuckPanel
              editor={editor}
              lifecycle={lifecycle}
              onConfirm={setConfirmation}
            />
          )}
          <EditorAside
            cover={cover}
            editor={editor}
            onConfirm={setConfirmation}
            ownerId={props.ownerId}
            steps={steps}
          />
        </div>
      </form>
      {dialog}
    </section>
  );
}
