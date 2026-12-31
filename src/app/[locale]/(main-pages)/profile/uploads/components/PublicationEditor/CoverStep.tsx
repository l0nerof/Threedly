import { CoverDropArt } from "@/src/business/components/ClayArt";
import { modelCoverImageMimeTypeExtensions } from "@/src/business/constants/modelUpload";
import type { PublicationCover } from "@/src/business/hooks/usePublicationCover";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { Button } from "@/src/shared/components/Button";
import { ImageUp } from "lucide-react";
import { useTranslations } from "next-intl";
import CoverPicture from "./CoverPicture";
import { ChosenFile, DropWell, FileDrop } from "./FileDrop";
import StepPanel from "./StepPanel";

type CoverStepProps = {
  cover: PublicationCover;
  editor: PublicationEditorHandle;
  steps: PublicationSteps;
};

function CoverStep({ cover, editor, steps }: CoverStepProps) {
  const t = useTranslations("Profile.uploads.editor");
  const buttonId = steps.fieldId("cover");
  const file = editor.files.cover ?? editor.saved?.cover;
  const isDisabled = !editor.editable || !editor.canUpload;

  return (
    <StepPanel
      step="cover"
      steps={steps}
      title={t("steps.cover")}
      intro={t("coverIntro")}
    >
      <FileDrop
        accept={Object.keys(modelCoverImageMimeTypeExtensions).join(",")}
        buttonId={buttonId}
        inputLabel={t("chooseCover")}
        isDisabled={isDisabled}
        onSelect={cover.select}
        refusal={t("coverRefused")}
      >
        {({ browse, isOver, undo }) =>
          file ? (
            <>
              {cover.src && (
                <div className="bg-muted inset-shadow-pressed relative aspect-4/3 max-h-112 w-full overflow-hidden rounded-3xl">
                  <CoverPicture
                    src={cover.src}
                    alt={t("coverAlt")}
                    cover={cover}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-contain"
                  />
                </div>
              )}
              <ChosenFile
                file={file}
                isOver={isOver}
                isUnsaved={editor.files.cover !== null}
              >
                <Button
                  type="button"
                  id={buttonId}
                  variant="outline"
                  disabled={isDisabled}
                  onClick={browse}
                >
                  {t("replaceCover")}
                </Button>
                {editor.files.cover && (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={!editor.editable}
                    onClick={undo}
                  >
                    {t(editor.saved?.cover ? "undoCover" : "removeCover")}
                  </Button>
                )}
              </ChosenFile>
            </>
          ) : (
            <DropWell
              art={<CoverDropArt />}
              hint={t("coverHint")}
              isOver={isOver}
              title={t("coverDrop")}
              touchTitle={t("coverAdd")}
              button={
                <Button
                  type="button"
                  id={buttonId}
                  size="lg"
                  disabled={isDisabled}
                  onClick={browse}
                >
                  <ImageUp aria-hidden className="size-5" />
                  {t("chooseCover")}
                </Button>
              }
            />
          )
        }
      </FileDrop>
    </StepPanel>
  );
}

export default CoverStep;
