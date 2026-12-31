import ModelCardShell from "@/src/business/components/ModelCardShell";
import type { PublicationCover } from "@/src/business/hooks/usePublicationCover";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Check, LoaderCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import PublicationPreview from "../PublicationPreview";
import CoverPicture from "./CoverPicture";
import EditorMessages, { type EditorConfirmation } from "./EditorMessages";

type SaveBoxProps = {
  editor: PublicationEditorHandle;
  onConfirm: (intent: EditorConfirmation) => void;
  steps: PublicationSteps;
};

/** Nothing is saved by itself: this says what is, and saves the rest. */
function SaveBox({ editor, onConfirm, steps }: SaveBoxProps) {
  const t = useTranslations("Profile.uploads.editor");
  const { dirty, notice, pending, saved } = editor;
  const { isAfterFirstSave } = steps;
  const stateRef = useRef<HTMLParagraphElement>(null);

  // The pressed button stayed on the page of the new model.
  useEffect(() => {
    if (isAfterFirstSave) stateRef.current?.focus({ preventScroll: true });
  }, [isAfterFirstSave]);

  return (
    <section
      aria-label={t("lifecycle.draft")}
      className="flex flex-col gap-3 p-4 sm:p-5"
    >
      {steps.current !== "publish" && (
        <EditorMessages editor={editor} onConfirm={onConfirm} />
      )}
      <p
        ref={stateRef}
        role="status"
        tabIndex={-1}
        className="flex items-center gap-2.5 text-sm font-medium outline-none"
      >
        {pending ? (
          <LoaderCircle
            aria-hidden
            className="size-4 shrink-0 motion-safe:animate-spin"
          />
        ) : (
          <span
            aria-hidden
            className={cn(
              "size-2 shrink-0 rounded-full",
              dirty ? "bg-primary" : saved ? "bg-axis-y" : "bg-foreground/25",
            )}
          />
        )}
        {pending
          ? t(`pending.${pending}`)
          : dirty
            ? t("unsaved")
            : notice === "saved"
              ? t("notices.saved")
              : t(saved ? "savedState" : "newState")}
      </p>
      <Button
        type="submit"
        variant="outline"
        disabled={!editor.canWrite || !dirty || (!saved && !editor.canUpload)}
      >
        {t("save")}
      </Button>
      <p className="text-muted-foreground text-sm text-pretty">
        {t("manualSave")}
      </p>
      {saved && (
        <Button
          type="button"
          variant="ghost"
          disabled={!!pending || editor.needsReview}
          onClick={() => onConfirm("delete")}
          className="text-destructive hover:text-destructive"
        >
          {t("delete")}
        </Button>
      )}
    </section>
  );
}

/** The catalog's card, from what there is so far. */
function CardPreview({
  cover,
  editor,
}: {
  cover: PublicationCover;
  editor: PublicationEditorHandle;
}) {
  const t = useTranslations("Profile.uploads.editor");
  const card = useTranslations("Catalog.resultsArea.modelCard");
  const locale = useLocale();
  const { minimumPlan, titleEn, titleUa } = editor.metadata;
  const title = (locale === "ua" ? titleUa : titleEn).trim() || t("untitled");

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-muted-foreground text-sm">
        {t("card.caption")}
      </figcaption>
      <ModelCardShell
        title={title}
        plan={minimumPlan}
        planLabel={card(`planBadge.${minimumPlan}`)}
        formatLabel={publicationSource(editor.files, editor.saved)?.extension}
        meta={card("downloads", { count: 0, form: pluralForm(0, locale) })}
        media={
          cover.src ? (
            <CoverPicture
              src={cover.src}
              alt={title}
              cover={cover}
              sizes="(max-width: 1024px) 50vw, 21rem"
              className="object-cover"
            />
          ) : (
            <span className="text-muted-foreground absolute inset-0 grid place-items-center p-6 text-center text-sm font-medium">
              {t("card.cover")}
            </span>
          )
        }
      />
    </figure>
  );
}

function Readiness({
  editor,
  steps,
}: {
  editor: PublicationEditorHandle;
  steps: PublicationSteps;
}) {
  const t = useTranslations("Profile.uploads.editor.readiness");
  const { completed, items, metadataValid, total } = editor.readiness;

  return (
    <section aria-label={t("title")} className="flex flex-col gap-3 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base">{t("title")}</h2>
        <p role="status" className="text-muted-foreground font-mono text-xs">
          {t("progress", { complete: completed, total })}
        </p>
      </div>
      <progress
        aria-label={t("title")}
        value={completed}
        max={total}
        className="bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-value]:bg-primary h-1 w-full appearance-none overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:transition-[width]"
      />
      <ul className="-mx-2 -mb-2 flex flex-col">
        {items.map(({ key, isComplete }) => (
          <li key={key}>
            <button
              type="button"
              aria-label={`${t(`items.${key}`)}, ${t(isComplete ? "complete" : "missing")}`}
              onClick={() => steps.goToField(key)}
              className={cn(
                "hover:bg-muted focus-visible:ring-ring/50 flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-left text-sm transition-colors outline-none focus-visible:ring-[3px] pointer-coarse:min-h-11",
                isComplete && "text-muted-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "text-foreground grid size-5 shrink-0 place-items-center rounded-md border",
                  isComplete
                    ? "bg-tone-green border-transparent"
                    : "border-foreground/25",
                )}
              >
                {isComplete && <Check className="size-3.5" />}
              </span>
              {t(`items.${key}`)}
            </button>
          </li>
        ))}
      </ul>
      {!metadataValid && (
        <p role="alert" className="text-destructive text-sm">
          {t("invalidMetadata")}
        </p>
      )}
    </section>
  );
}

type EditorAsideProps = SaveBoxProps & {
  cover: PublicationCover;
  ownerId: string;
};

/** What stands by every step: saving, the look of it all and what is left. */
function EditorAside({
  cover,
  editor,
  onConfirm,
  ownerId,
  steps,
}: EditorAsideProps) {
  const isDraft = editor.lifecycle === "draft";

  return (
    <div className="border-t lg:border-t-0 lg:border-l">
      <div className="divide-y lg:sticky lg:top-14">
        {isDraft && (
          <SaveBox editor={editor} onConfirm={onConfirm} steps={steps} />
        )}
        {isDraft && <Readiness editor={editor} steps={steps} />}
        <div className="flex flex-col gap-3 p-4 *:max-w-80 sm:p-5">
          <CardPreview cover={cover} editor={editor} />
          <PublicationPreview editor={editor} ownerId={ownerId} />
        </div>
      </div>
    </div>
  );
}

export default EditorAside;
