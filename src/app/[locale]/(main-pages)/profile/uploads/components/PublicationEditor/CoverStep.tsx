import RenderRegion from "@/src/business/components/RenderRegion";
import { modelCoverImageMimeTypeExtensions } from "@/src/business/constants/modelUpload";
import type { PublicationCover } from "@/src/business/hooks/usePublicationCover";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationModel } from "@/src/business/hooks/usePublicationModel";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { getModelCoverImageExtension } from "@/src/business/utils/modelUpload";
import type { StageView } from "@/src/business/utils/stage/modelStage";
import { Button } from "@/src/shared/components/Button";
import { Camera, ImageUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { flushSync } from "react-dom";
import CoverCamera from "./CoverCamera";
import CoverPicture from "./CoverPicture";
import { ChosenFile, DropWell, FileDrop } from "./FileDrop";
import StepPanel from "./StepPanel";
import { COVER_FRAME, COVER_PLACE, COVER_ROOM } from "./coverFrame";

type CoverStepProps = {
  cover: PublicationCover;
  editor: PublicationEditorHandle;
  model: PublicationModel;
  steps: PublicationSteps;
};

function CoverStep({ cover, editor, model, steps }: CoverStepProps) {
  const t = useTranslations("Profile.uploads.editor");
  const buttonId = steps.fieldId("cover");
  const file = editor.files.cover ?? editor.saved?.cover;
  const isDisabled = !editor.editable || !editor.canUpload;
  const sourceName = publicationSource(editor.files, editor.saved)?.name ?? "";
  const hasModel = model.state === "reading" || model.state === "ready";
  /** Asked for, when there is a cover already or the model has to come. */
  const [isAsked, setIsAsked] = useState(false);
  const isCameraOpen = hasModel
    ? isAsked || !file
    : isAsked && model.state === "failed";
  const [view, setView] = useState<StageView | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  /** The pressed button goes away, so its place has to have another. */
  function setCamera(isOpen: boolean) {
    if (isOpen && !hasModel) model.read();
    flushSync(() => setIsAsked(isOpen));
    document.getElementById(buttonId)?.focus({ preventScroll: true });
  }

  const cameraButton = (hasModel || model.state === "saved") && (
    <Button
      type="button"
      variant="outline"
      disabled={isDisabled}
      onClick={() => setCamera(true)}
    >
      <Camera aria-hidden />
      {t("camera.open")}
    </Button>
  );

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
        onSelect={(file) => {
          const isTaken = cover.select(file);
          if (isTaken) {
            setIsAsked(false);
            setIsFlashing(false);
          }
          return isTaken;
        }}
        refusal={t("coverRefused")}
      >
        {({ browse, isOver, select, undo }) =>
          // A closed step has no need of a stage.
          isCameraOpen && steps.current === "cover" ? (
            <CoverCamera
              buttonId={buttonId}
              isDisabled={isDisabled}
              isOver={isOver}
              model={model}
              title={sourceName}
              view={view}
              onLeave={setView}
              onTake={(picture) => {
                const extension = getModelCoverImageExtension(picture.type);
                const name = sourceName.replace(/\.[^.]*$/, "");
                select(
                  new File([picture], `${name}.${extension}`, {
                    type: picture.type,
                  }),
                );
                setIsFlashing(true);
              }}
            >
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isDisabled}
                onClick={browse}
              >
                <ImageUp aria-hidden className="size-5" />
                {t("chooseCover")}
              </Button>
              {file && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setCamera(false)}
                >
                  {t("camera.keep")}
                </Button>
              )}
            </CoverCamera>
          ) : file ? (
            <div className={COVER_ROOM}>
              {cover.src && (
                <div className={COVER_PLACE}>
                  <div className={COVER_FRAME}>
                    <CoverPicture
                      src={cover.src}
                      alt={t("coverAlt")}
                      cover={cover}
                      sizes="28rem"
                      className="object-contain"
                    />
                    {isFlashing && (
                      <span
                        aria-hidden
                        onAnimationEnd={() => setIsFlashing(false)}
                        className="bg-surface-elevated dark:bg-foreground/50 animate-out fade-out fill-mode-forwards pointer-events-none absolute inset-0 duration-500 motion-reduce:hidden"
                      />
                    )}
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1">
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
                  {cameraButton}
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
              </div>
            </div>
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
                <div className="flex flex-wrap items-center justify-center gap-2">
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
                  {cameraButton}
                </div>
              }
            />
          )
        }
      </FileDrop>
    </StepPanel>
  );
}

export default CoverStep;
