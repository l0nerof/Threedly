import BoundingBox from "@/src/business/components/BoundingBox";
import { modelUploadExtensions } from "@/src/business/constants/modelUpload";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { FileUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChosenFile, DropWell, FileDrop } from "./FileDrop";
import StepPanel from "./StepPanel";

type FileStepProps = {
  editor: PublicationEditorHandle;
  steps: PublicationSteps;
};

function FileStep({ editor, steps }: FileStepProps) {
  const t = useTranslations("Profile.uploads.editor");
  const buttonId = steps.fieldId("source");
  const source = publicationSource(editor.files, editor.saved);
  const isDisabled = !editor.editable || !editor.canUpload;

  return (
    <StepPanel
      step="file"
      steps={steps}
      title={t("sourceTitle")}
      intro={t("sourceIntro")}
    >
      <FileDrop
        accept={modelUploadExtensions.map((ext) => `.${ext}`).join(",")}
        buttonId={buttonId}
        inputLabel={t("chooseSource")}
        isDisabled={isDisabled}
        onSelect={(file) => editor.selectFile("source", file)}
        refusal={t("sourceRefused")}
      >
        {({ browse, isOver, undo }) =>
          source ? (
            <ChosenFile
              file={source}
              isOver={isOver}
              isUnsaved={editor.files.source !== null}
              art={
                <span
                  aria-hidden
                  className="bg-stage text-muted-foreground grid size-12 place-items-center rounded-lg border font-mono text-xs uppercase"
                >
                  {source.extension}
                </span>
              }
            >
              <Button
                type="button"
                id={buttonId}
                variant="outline"
                disabled={isDisabled}
                onClick={browse}
              >
                {t("replaceSource")}
              </Button>
              {editor.files.source && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!editor.editable}
                  onClick={undo}
                >
                  {t(editor.saved?.source ? "undoSource" : "removeSource")}
                </Button>
              )}
            </ChosenFile>
          ) : (
            <DropWell
              art={
                <BoundingBox className="absolute! inset-x-0 top-0 -z-10 h-60 sm:h-68" />
              }
              hint={t("sourceHint")}
              isOver={isOver}
              title={t("sourceDrop")}
              touchTitle={t("sourceAdd")}
              button={
                <Button
                  type="button"
                  id={buttonId}
                  size="lg"
                  disabled={isDisabled}
                  onClick={browse}
                >
                  <FileUp aria-hidden className="size-5" />
                  {t("chooseSource")}
                </Button>
              }
            />
          )
        }
      </FileDrop>
    </StepPanel>
  );
}

export default FileStep;
