import { ModelDropArt } from "@/src/business/components/ClayArt";
import { modelUploadExtensions } from "@/src/business/constants/modelUpload";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationModel } from "@/src/business/hooks/usePublicationModel";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { FileUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { ChosenFile, DropWell, FileDrop } from "./FileDrop";
import SourceStage from "./SourceStage";
import StepPanel from "./StepPanel";

type FileStepProps = {
  editor: PublicationEditorHandle;
  model: PublicationModel;
  steps: PublicationSteps;
};

function FileStep({ editor, model, steps }: FileStepProps) {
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
        onSelect={model.select}
        refusal={t("sourceRefused")}
      >
        {({ browse, isOver, undo }) =>
          source ? (
            <>
              {/* A closed step has no need of a stage. */}
              {steps.current === "file" && (
                <SourceStage model={model} title={source.name} />
              )}
              <ChosenFile
                file={source}
                isOver={isOver}
                isUnsaved={editor.files.source !== null}
                art={
                  <span
                    aria-hidden
                    className="bg-tone-blue rounded-blob inset-shadow-puff grid size-14 place-items-center text-sm font-extrabold uppercase"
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
            </>
          ) : (
            <DropWell
              art={<ModelDropArt />}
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
