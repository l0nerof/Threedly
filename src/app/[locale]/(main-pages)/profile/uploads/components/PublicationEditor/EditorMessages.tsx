import ClayNote from "@/src/business/components/ClayNote";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

/** What needs a "yes" first. */
export type EditorConfirmation = "delete" | "cancel" | "reload";

type EditorMessagesProps = {
  editor: PublicationEditorHandle;
  onConfirm: (intent: EditorConfirmation) => void;
};

/** What came of the last action and what to do next, by the button that began it. */
function EditorMessages({ editor, onConfirm }: EditorMessagesProps) {
  const t = useTranslations("Profile.uploads.editor");
  const ref = useRef<HTMLDivElement>(null);
  const { error, needsReview, notice } = editor;
  // Publishing ends with a cleanup of its own: leftovers are what it leaves.
  const hasLeftovers =
    editor.pending !== "publish" &&
    (editor.cleanupPending || error === "cleanup_incomplete");

  useEffect(() => {
    if (error) ref.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  return (
    <div ref={ref} className="flex scroll-my-24 flex-col gap-3 empty:hidden">
      {error && (
        <ClayNote tone="error">
          <p>{t(`errors.${error}`)}</p>
          {notice === "partial" && <p>{t("notices.partial")}</p>}
        </ClayNote>
      )}
      {!error && (notice === "cancelled" || notice === "cleaned") && (
        <ClayNote tone="success">{t(`notices.${notice}`)}</ClayNote>
      )}
      {needsReview && (
        <>
          <p className="text-sm text-pretty">{t("reviewRequired")}</p>
          <Button
            type="button"
            variant="outline"
            disabled={!!editor.pending}
            onClick={() => onConfirm("reload")}
          >
            {t("loadSaved")}
          </Button>
        </>
      )}
      {hasLeftovers && (
        <>
          {!error && <p className="text-sm text-pretty">{t("leftovers")}</p>}
          <Button
            type="button"
            variant="outline"
            disabled={!!editor.pending || needsReview}
            onClick={() => void editor.run("cleanup")}
          >
            {t("retryCleanup")}
          </Button>
        </>
      )}
    </div>
  );
}

export default EditorMessages;
