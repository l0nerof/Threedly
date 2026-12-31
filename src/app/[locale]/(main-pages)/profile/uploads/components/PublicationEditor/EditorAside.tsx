import ModelCardShell from "@/src/business/components/ModelCardShell";
import { DARK_CLAY_WELLS } from "@/src/business/constants/clay";
import type { PublicationCover } from "@/src/business/hooks/usePublicationCover";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { pickClay } from "@/src/business/utils/pickClay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Check, LoaderCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import PublicationPreview from "../PublicationPreview";
import CoverPicture from "./CoverPicture";
import EditorMessages, { type EditorConfirmation } from "./EditorMessages";

const PAPER = "bg-surface inset-shadow-puff rounded-4xl border shadow-xs";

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
      className={cn(PAPER, "flex flex-col gap-3 p-5")}
    >
      {steps.current !== "publish" && (
        <EditorMessages editor={editor} onConfirm={onConfirm} />
      )}
      <p
        ref={stateRef}
        role="status"
        tabIndex={-1}
        className="flex items-center gap-2.5 text-sm font-semibold outline-none"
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
              "size-2.5 shrink-0 rounded-full",
              dirty ? "bg-primary" : saved ? "bg-chart-4" : "bg-foreground/25",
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
  const source = publicationSource(editor.files, editor.saved);

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-muted-foreground px-1 text-sm font-medium">
        {t("card.caption")}
      </figcaption>
      <ModelCardShell
        title={title}
        plan={minimumPlan}
        planLabel={card(`planBadge.${minimumPlan}`)}
        formatLabel={source?.extension}
        meta={card("downloads", { count: 0, form: pluralForm(0, locale) })}
        media={
          cover.src ? (
            <CoverPicture
              src={cover.src}
              alt={title}
              cover={cover}
              sizes="(max-width: 1024px) 50vw, 21rem"
              className={cn(
                "object-cover",
                pickClay(DARK_CLAY_WELLS, source?.name ?? ""),
              )}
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
    <section
      aria-label={t("title")}
      className={cn(PAPER, "flex flex-col gap-3 p-5")}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl">{t("title")}</h2>
        <p role="status" className="text-muted-foreground text-sm">
          {t("progress", { complete: completed, total })}
        </p>
      </div>
      <progress
        aria-label={t("title")}
        value={completed}
        max={total}
        className="bg-muted inset-shadow-pressed [&::-moz-progress-bar]:bg-chart-4 [&::-webkit-progress-value]:bg-chart-4 h-2.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full"
      />
      <ul className="-mx-2 -mb-2 flex flex-col">
        {items.map(({ key, isComplete }) => (
          <li key={key}>
            <button
              type="button"
              aria-label={`${t(`items.${key}`)}, ${t(isComplete ? "complete" : "missing")}`}
              onClick={() => steps.goToField(key)}
              className={cn(
                "hover:bg-muted focus-visible:ring-ring/50 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 text-left font-medium transition-colors outline-none focus-visible:ring-[3px]",
                isComplete && "text-muted-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "text-foreground grid size-6.5 shrink-0 place-items-center rounded-full",
                  isComplete
                    ? "bg-tone-green"
                    : "border-foreground/25 border-2",
                )}
              >
                {isComplete && <Check className="size-4" strokeWidth={3} />}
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
    <div className="grid gap-6 md:max-lg:grid-cols-2 lg:sticky lg:top-24">
      {isDraft && (
        <SaveBox editor={editor} onConfirm={onConfirm} steps={steps} />
      )}
      <div className="flex flex-col gap-3 md:max-lg:row-span-2">
        <CardPreview cover={cover} editor={editor} />
        <PublicationPreview editor={editor} ownerId={ownerId} />
      </div>
      {isDraft && <Readiness editor={editor} steps={steps} />}
    </div>
  );
}

export default EditorAside;
