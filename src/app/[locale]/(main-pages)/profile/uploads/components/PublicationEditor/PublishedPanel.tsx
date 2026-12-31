import RenderRegion from "@/src/business/components/RenderRegion";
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

/** The whole scene is rendered: nothing is left to do. */
function PublishedPanel({ editor, onConfirm }: PublishedPanelProps) {
  const t = useTranslations("Profile.uploads.editor");

  return (
    <div className="bg-surface flex flex-col items-center gap-6 overflow-hidden rounded-2xl border px-5 pb-12 text-center">
      <div className="bg-studio relative -mx-5 h-64 self-stretch border-b sm:h-80">
        <RenderRegion
          scene="lounge"
          sizes="(min-width: 1152px) 1152px, 100vw"
          regionClassName="h-[calc(100%-2rem)] w-[calc(100%-2rem)]"
          className="absolute inset-0"
        />
      </div>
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
