"use client";

import { useModelManagement } from "@/src/business/hooks/useModelManagement";
import type { ModelManagementControlsProps } from "@/src/business/types/modelManagement";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/shared/components/AlertDialog";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import ModelEditSheet from "../ModelEditSheet";
import { UploadRowActions, UploadRowNotes } from "../UploadRow";

export default function ModelManagementActions(
  props: ModelManagementControlsProps,
) {
  const control = useModelManagement(props.ownerId, props.model.id);
  return (
    <SessionControls key={control.scopeKey} {...props} control={control} />
  );
}

function SessionControls({
  model,
  canUpload,
  categoryGroups,
  control,
}: ModelManagementControlsProps & {
  control: ReturnType<typeof useModelManagement>;
}) {
  const t = useTranslations("Profile.uploads.management");
  const locale = useLocale();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const effective = control.observed ?? model;
  const disabled = control.isPending || !control.canAct;
  const publicationDenied =
    !canUpload || control.lastError === "upload_not_allowed";
  if (control.gone)
    return (
      <UploadRowNotes>
        <p role="status">{t("deleted")}</p>
      </UploadRowNotes>
    );
  if (!control.identityMatches)
    return (
      <UploadRowNotes>
        <p role="status">
          {t(
            control.checkingSession ? "sessionChecking" : "sessionUnavailable",
          )}
        </p>
        {!control.checkingSession && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => void control.retrySession()}
          >
            {t("retry")}
          </Button>
        )}
      </UploadRowNotes>
    );
  return (
    <>
      <UploadRowActions>
        {!effective.deletion_pending && (
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={
                disabled ||
                !categoryGroups?.some((group) => group.categories.length)
              }
              onClick={() => setEditing(true)}
            >
              {t("edit")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={
                disabled ||
                (effective.status !== "published" && publicationDenied)
              }
              onClick={() =>
                void control.run({
                  type:
                    effective.status === "published" ? "archive" : "publish",
                })
              }
            >
              {t(effective.status === "published" ? "archive" : "publish")}
            </Button>
          </>
        )}
        <AlertDialog
          open={deleting}
          onOpenChange={(open) => {
            if (!control.isPending) setDeleting(open);
          }}
        >
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 aria-hidden />
              <span
                className={cn(!effective.deletion_pending && "max-sm:sr-only")}
              >
                {t(effective.deletion_pending ? "continueDelete" : "delete")}
              </span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("deleteDescription", {
                  title: locale === "ua" ? model.title_ua : model.title_en,
                })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {control.lastError && (
              <p role="alert" className="text-destructive text-sm">
                {t(`errors.${control.lastError}`)}
              </p>
            )}
            {effective.deletion_pending && (
              <p className="text-muted-foreground text-sm">
                {t("deletionPending")}
              </p>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={control.isPending}>
                {t("cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={disabled}
                onClick={async (event) => {
                  event.preventDefault();
                  const result = await control.run({ type: "delete" });
                  if (result?.ok) setDeleting(false);
                }}
              >
                {t(
                  control.isPending
                    ? "deleting"
                    : effective.deletion_pending
                      ? "continueDelete"
                      : "confirmDelete",
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </UploadRowActions>
      <UploadRowNotes>
        {effective.deletion_pending && (
          <p role="status">{t("deletionPending")}</p>
        )}
        {control.lastError && (
          <p role="alert" className="text-destructive">
            {t(`errors.${control.lastError}`)}
          </p>
        )}
        {control.needsRecheck && (
          <>
            <p>{t("recheckRequired")}</p>
            <Button
              variant="outline"
              size="sm"
              disabled={control.isPending}
              onClick={() => void control.recheck()}
            >
              {t("recheck")}
            </Button>
          </>
        )}
        {!effective.deletion_pending &&
          effective.status !== "published" &&
          publicationDenied && (
            <p className="text-muted-foreground">{t("publishUnavailable")}</p>
          )}
        {control.isPending && (
          <p role="status">
            {t(control.pendingIntent === "delete" ? "deleting" : "pending")}
          </p>
        )}
      </UploadRowNotes>
      <ModelEditSheet
        open={editing}
        onOpenChange={(open) => {
          if (!control.isPending) setEditing(open);
        }}
        read={control.read}
        onSave={(metadata) => control.run({ type: "update", metadata })}
        categoryGroups={categoryGroups}
        isPending={control.isPending}
        canSubmit={control.canAct && !effective.deletion_pending}
        error={control.lastError}
      />
    </>
  );
}
