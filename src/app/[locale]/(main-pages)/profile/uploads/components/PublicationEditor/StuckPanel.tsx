import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import EditorMessages, { type EditorConfirmation } from "./EditorMessages";

type StuckPanelProps = {
  editor: PublicationEditorHandle;
  lifecycle: "publishing" | "cancelling" | "deleting";
  onConfirm: (intent: EditorConfirmation) => void;
};

/** A draft whose publication, its cancelling or its deletion broke off halfway. */
function StuckPanel({ editor, lifecycle, onConfirm }: StuckPanelProps) {
  const t = useTranslations("Profile.uploads.editor");
  const { pending } = editor;
  const isBusy = !!pending || editor.needsReview;

  return (
    <section
      aria-labelledby="stuck-draft"
      className="flex flex-col gap-5 p-4 sm:p-6"
    >
      <div className="flex flex-col gap-1.5">
        <h2 id="stuck-draft" className="text-xl sm:text-2xl">
          {t(`stuck.${lifecycle}.title`)}
        </h2>
        <p className="text-muted-foreground max-w-prose text-pretty">
          {t(`stuck.${lifecycle}.description`)}
        </p>
      </div>
      <EditorMessages editor={editor} onConfirm={onConfirm} />
      {pending && (
        <p
          role="status"
          className="flex items-center gap-2.5 text-sm font-semibold"
        >
          <LoaderCircle
            aria-hidden
            className="size-4 shrink-0 motion-safe:animate-spin"
          />
          {t(`pending.${pending}`)}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {lifecycle === "publishing" ? (
          <>
            <Button
              type="button"
              disabled={isBusy || !editor.canUpload}
              onClick={() => void editor.run("publish")}
            >
              {t("retryPublish")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => onConfirm("cancel")}
            >
              {t("cancelPublish")}
            </Button>
          </>
        ) : (
          !editor.cleanupPending &&
          editor.error !== "cleanup_incomplete" && (
            <Button
              type="button"
              disabled={isBusy}
              onClick={() => void editor.run("cleanup")}
            >
              {t("retryCleanup")}
            </Button>
          )
        )}
        {lifecycle !== "deleting" && (
          <Button
            type="button"
            variant="ghost"
            disabled={isBusy}
            onClick={() => onConfirm("delete")}
            className="text-destructive hover:text-destructive"
          >
            {t("delete")}
          </Button>
        )}
      </div>
    </section>
  );
}

export default StuckPanel;
