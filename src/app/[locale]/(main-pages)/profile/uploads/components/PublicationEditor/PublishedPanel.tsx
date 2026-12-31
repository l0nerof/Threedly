import { PublishedArt } from "@/src/business/components/ClayArt";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { LoaderCircle, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import EditorMessages, { type EditorConfirmation } from "./EditorMessages";

type PublishedPanelProps = {
  editor: PublicationEditorHandle;
  onConfirm: (intent: EditorConfirmation) => void;
};

function PublishedPanel({ editor, onConfirm }: PublishedPanelProps) {
  const t = useTranslations("Profile.uploads.editor");

  return (
    <div className="bg-surface inset-shadow-puff flex flex-col items-center gap-6 rounded-4xl border px-5 py-12 text-center shadow-sm">
      <PublishedArt />
      <p role="status" className="max-w-md text-lg text-balance">
        {t("publishedDescription")}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/profile/uploads">{t("back")}</Link>
        </Button>
        {editor.canUpload && (
          <Button asChild size="lg" variant="outline">
            <Link href="/profile/uploads/new">
              <Plus aria-hidden className="size-5" />
              {t("createAnother")}
            </Link>
          </Button>
        )}
      </div>
      <div className="flex w-full max-w-md flex-col gap-3 text-left empty:hidden">
        <EditorMessages editor={editor} onConfirm={onConfirm} />
        {editor.pending && editor.pending !== "publish" && (
          <p
            role="status"
            className="flex items-center justify-center gap-2.5 text-sm font-semibold"
          >
            <LoaderCircle
              aria-hidden
              className="size-4 shrink-0 motion-safe:animate-spin"
            />
            {t(`pending.${editor.pending}`)}
          </p>
        )}
      </div>
    </div>
  );
}

export default PublishedPanel;
