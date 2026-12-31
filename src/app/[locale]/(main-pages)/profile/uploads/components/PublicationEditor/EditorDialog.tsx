import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/shared/components/AlertDialog";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { EditorConfirmation } from "./EditorMessages";

type EditorDialogProps = {
  confirmation: EditorConfirmation | null;
  editor: PublicationEditorHandle;
  onClose: () => void;
};

/** Asks before anything is lost: here, or on the way out of the page. */
function EditorDialog({ confirmation, editor, onClose }: EditorDialogProps) {
  const t = useTranslations("Profile.uploads.editor");
  const { navigationGuard, pending } = editor;
  const asked = navigationGuard.active ? "leave" : confirmation;
  const [shown, setShown] = useState(asked);

  // The question stays on the dialog while it fades away.
  if (asked && asked !== shown) setShown(asked);

  function confirm() {
    onClose();
    if (asked === "leave") navigationGuard.accept();
    else if (asked) void editor.run(asked, asked === "reload");
  }

  return (
    <AlertDialog
      open={asked !== null}
      onOpenChange={(isOpen) => {
        if (isOpen) return;
        if (navigationGuard.active) navigationGuard.reject();
        else if (!pending) onClose();
      }}
    >
      <AlertDialogContent
        onEscapeKeyDown={(event) => {
          if (pending && !navigationGuard.active) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            {shown && t(`confirm.${shown}.title`)}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {shown && t(`confirm.${shown}.description`)}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={!!pending && !navigationGuard.active}>
            {shown && t(`confirm.${shown}.stay`)}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={shown === "delete" ? "destructive" : "default"}
            disabled={!!pending}
            onClick={(event) => {
              event.preventDefault();
              confirm();
            }}
          >
            {shown && t(`confirm.${shown}.action`)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default EditorDialog;
