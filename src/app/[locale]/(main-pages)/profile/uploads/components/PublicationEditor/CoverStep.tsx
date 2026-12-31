import RenderRegion from "@/src/business/components/RenderRegion";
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
                <div className="bg-stage relative aspect-4/3 max-h-112 w-full overflow-hidden rounded-xl border">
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
              art={
                <RenderRegion
                  scene="lounge"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  regionClassName="h-3/5 w-2/5"
                  isRoaming
                  className="absolute inset-x-0 top-0 -z-10 h-56 sm:h-64"
                />
              }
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
