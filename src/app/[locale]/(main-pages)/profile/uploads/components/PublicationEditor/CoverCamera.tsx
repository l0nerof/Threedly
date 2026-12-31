import StageTools from "@/src/business/components/StageTools";
import { MODEL_COVER_PICTURE_SIZE } from "@/src/business/constants/modelUpload";
import { useModelStage } from "@/src/business/hooks/useModelStage";
import type { PublicationModel } from "@/src/business/hooks/usePublicationModel";
import type { StageView } from "@/src/business/utils/stage/modelStage";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Camera, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { COVER_FRAME, COVER_PLACE, COVER_ROOM } from "./coverFrame";

type CoverCameraProps = {
  /** The button that takes the picture. */
  buttonId: string;
  /** The way to a picture that is ready. */
  children: ReactNode;
  isDisabled: boolean;
  isOver: boolean;
  model: PublicationModel;
  /** Tells where the camera was, for `view` the next time. */
  onLeave: (view: StageView) => void;
  onTake: (picture: Blob) => void;
  title: string;
  view: StageView | null;
};

/** Takes the cover from the model itself: the frame is the card's own. */
function CoverCamera({
  buttonId,
  children,
  isDisabled,
  isOver,
  model,
  onLeave,
  onTake,
  title,
  view,
}: CoverCameraProps) {
  const t = useTranslations("Profile.uploads.editor");
  const viewer = useTranslations("ModelViewer");
  const hostRef = useRef<HTMLDivElement>(null);
  const [isTaking, startTaking] = useTransition();
  const [isMissed, setIsMissed] = useState(false);
  const { hasFailed, stage } = useModelStage(
    hostRef,
    model.data?.object ?? null,
    { hasGrid: false, view },
  );
  const isBroken = hasFailed || model.state === "failed";

  useEffect(() => {
    if (!stage) return;
    return () => onLeave(stage.heading);
  }, [onLeave, stage]);

  function take() {
    if (!stage || isTaking) return;
    startTaking(async () => {
      const picture = await stage.picture(MODEL_COVER_PICTURE_SIZE, 1);
      setIsMissed(!picture);
      if (picture) onTake(picture);
    });
  }

  return (
    <div className={COVER_ROOM}>
      <div className={COVER_PLACE}>
        <div data-over={isOver || undefined} className={COVER_FRAME}>
          <div
            ref={hostRef}
            role="img"
            aria-label={viewer("label", { title })}
            className={cn(
              "absolute inset-0 touch-pan-y transition-opacity duration-300 select-none",
              stage ? "cursor-grab active:cursor-grabbing" : "opacity-0",
            )}
          />
          <span
            aria-hidden
            className="selection-corners text-primary pointer-events-none absolute inset-3"
          />
          {isBroken ? (
            <div
              role="alert"
              className="text-muted-foreground absolute inset-0 grid place-content-center justify-items-center gap-3 p-8 text-center text-sm"
            >
              {viewer("error")}
              {model.canRetry && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={model.read}
                  className="text-foreground"
                >
                  {t("retry")}
                </Button>
              )}
            </div>
          ) : (
            !stage && (
              <p
                role="status"
                className="text-muted-foreground absolute inset-0 flex items-center justify-center gap-2 text-sm"
              >
                <LoaderCircle
                  aria-hidden
                  className="size-4 motion-safe:animate-spin"
                />
                {viewer("loading")}
              </p>
            )
          )}
        </div>
        {/* Over the picture they would hide the foot of a tall model. */}
        {!isBroken && (
          <div className="min-h-9.5 pointer-coarse:min-h-12.5">
            {stage && <StageTools stage={stage} className="justify-center" />}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-stretch gap-3 sm:items-start">
        <p className="text-muted-foreground mb-1 text-pretty">
          {t("camera.hint")}
        </p>
        <Button
          type="button"
          id={buttonId}
          size="lg"
          disabled={isDisabled}
          // It has the focus while the model is on its way, too.
          aria-disabled={!stage}
          onClick={take}
          className="aria-disabled:opacity-50"
        >
          <Camera aria-hidden className="size-5" />
          {t("camera.take")}
        </Button>
        {children}
        {isMissed && (
          <p role="alert" className="text-destructive text-sm font-medium">
            {t("camera.failed")}
          </p>
        )}
      </div>
    </div>
  );
}

export default CoverCamera;
