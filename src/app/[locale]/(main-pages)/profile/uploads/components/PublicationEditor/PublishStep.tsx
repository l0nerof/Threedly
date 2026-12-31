import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { ArrowRight, LoaderCircle, Rocket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import EditorMessages, { type EditorConfirmation } from "./EditorMessages";
import StepPanel from "./StepPanel";

type PublishStepProps = {
  categoryGroups: CategoryGroupOption[] | null;
  editor: PublicationEditorHandle;
  onConfirm: (intent: EditorConfirmation) => void;
  steps: PublicationSteps;
};

function PublishStep({
  categoryGroups,
  editor,
  onConfirm,
  steps,
}: PublishStepProps) {
  const t = useTranslations("Profile.uploads.editor");
  const labels = useTranslations("Profile.uploads.form");
  const locale = useLocale();
  const { metadata, readiness } = editor;
  const source = publicationSource(editor.files, editor.saved);
  const category = categoryGroups
    ?.flatMap((group) => group.categories)
    .find(({ id }) => id === metadata.categoryId);
  const missing = readiness.items.filter((item) => !item.isComplete);
  const isPublishing = editor.pending === "publish";
  const Icon = isPublishing ? LoaderCircle : Rocket;

  const summary = [
    { label: labels("titleUa"), value: metadata.titleUa.trim() },
    { label: labels("titleEn"), value: metadata.titleEn.trim() },
    {
      label: t("steps.file"),
      value:
        source && `${source.name} · ${formatFileSize(source.size, locale)}`,
    },
    { label: labels("category"), value: category?.label },
    { label: t("access.label"), value: t(`access.${metadata.minimumPlan}`) },
  ];

  return (
    <StepPanel
      step="publish"
      steps={steps}
      title={t("steps.publish")}
      intro={t("publishIntro")}
    >
      <dl className="bg-surface-elevated divide-y overflow-hidden rounded-3xl border">
        {summary.map(({ label, value }) => (
          <div
            key={label}
            className="grid grid-cols-[minmax(6.5rem,0.4fr)_minmax(0,1fr)] gap-3 px-4 py-3.5"
          >
            <dt className="text-muted-foreground text-sm leading-6">{label}</dt>
            <dd className="font-semibold wrap-anywhere">
              {value || (
                <span className="text-muted-foreground font-normal">
                  {t("notYet")}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      {missing.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-muted-foreground mr-1">{t("missing")}</p>
          <ul className="contents">
            {missing.map(({ key }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => steps.goToField(key)}
                  className="bg-tone-yellow text-foreground inset-shadow-puff ease-spring focus-visible:ring-ring/50 flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-[scale] duration-300 outline-none focus-visible:ring-[3px] motion-safe:active:scale-96"
                >
                  {t(`readiness.items.${key}`)}
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {steps.current === "publish" && (
          <EditorMessages editor={editor} onConfirm={onConfirm} />
        )}
        <Button
          type="button"
          size="lg"
          className="w-full"
          aria-busy={isPublishing}
          disabled={!editor.canWrite || !editor.canUpload || !editor.ready}
          onClick={() =>
            void editor.form.handleSubmit(() => editor.run("publish"))()
          }
        >
          <Icon
            aria-hidden
            className={
              isPublishing ? "size-5 motion-safe:animate-spin" : "size-5"
            }
          />
          {t("publish")}
        </Button>
      </div>
    </StepPanel>
  );
}

export default PublishStep;
