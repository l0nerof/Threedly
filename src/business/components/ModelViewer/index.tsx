"use client";

import StageTools, { StageTool } from "@/src/business/components/StageTools";
import { useModelStage } from "@/src/business/hooks/useModelStage";
import type {
  StageLook,
  StageSide,
} from "@/src/business/utils/stage/modelStage";
import { placeRulers } from "@/src/business/utils/stage/placeRulers";
import { Segments } from "@/src/shared/components/Segments";
import { usePrefersReducedMotion } from "@/src/shared/hooks/use-prefers-reduced-motion";
import { cn } from "@/src/shared/utils/cn";
import { LoaderCircle, Pause, Play, Ruler } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Object3D } from "three";

const LOOKS: StageLook[] = ["render", "clay", "wire"];
const SIDES: StageSide[] = ["width", "depth", "height"];

type ModelViewerProps = {
  title: string;
  /** The address of a GLB, or a model that is read here: null until it is. */
  source: string | Object3D | null;
  /** On show until the model is, and instead of it when it cannot be. */
  cover?: ReactNode;
  /** The file is in metres, so its size can be told. */
  isMetric?: boolean;
  className?: string;
};

/** A model to look at from all around, in three looks and with its size. */
function ModelViewer({
  title,
  source,
  cover,
  isMetric = true,
  className,
}: ModelViewerProps) {
  const t = useTranslations("ModelViewer");
  const isCalm = usePrefersReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const rulersRef = useRef<HTMLDivElement>(null);
  const { hasFailed, stage } = useModelStage(hostRef, source, {
    hasGrid: false,
    onDraw: (rulers) => {
      if (rulersRef.current) placeRulers(rulersRef.current, rulers);
    },
  });
  const [isTouched, setIsTouched] = useState(false);
  const [look, setLook] = useState<StageLook>("render");
  const [isTurning, setIsTurning] = useState(true);
  const [hasRulers, setHasRulers] = useState(false);

  useEffect(() => {
    stage?.setTurning(isTurning && !isCalm);
  }, [isCalm, isTurning, stage]);

  useEffect(() => {
    stage?.setLook(look, isCalm);
  }, [isCalm, look, stage]);

  const cm = (side: StageSide) =>
    t("centimetres", { value: Math.round((stage?.size[side] ?? 0) * 100) });

  return (
    <div
      className={cn(
        "@container/viewer relative isolate overflow-hidden",
        className,
      )}
    >
      {/* Where the viewer is small, the model stands clear of its buttons. */}
      <div className="absolute inset-x-0 top-10 bottom-16 @md/viewer:inset-y-0">
        <div
          aria-hidden={stage ? true : undefined}
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            stage && "opacity-0",
          )}
        >
          {cover}
        </div>
        <div
          ref={hostRef}
          role="img"
          aria-label={t("label", { title })}
          aria-hidden={stage ? undefined : true}
          onPointerDown={() => setIsTouched(true)}
          className={cn(
            "absolute inset-0 touch-pan-y transition-opacity duration-300 select-none",
            stage ? "cursor-grab active:cursor-grabbing" : "opacity-0",
          )}
        />

        {stage && hasRulers && (
          <div
            ref={rulersRef}
            aria-hidden
            className="text-primary pointer-events-none absolute inset-0"
          >
            <svg className="size-full overflow-visible">
              {SIDES.map((side) => (
                <line
                  key={side}
                  data-side={side}
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              ))}
            </svg>
            {SIDES.map((side) => (
              <span
                key={side}
                data-side={side}
                className="bg-surface text-foreground absolute top-0 left-0 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums shadow-xs"
              >
                {cm(side)}
              </span>
            ))}
          </div>
        )}
      </div>

      {stage && (
        <>
          <Segments
            label={t("looks.label")}
            value={look}
            options={LOOKS.map((value) => ({
              value,
              label: t(`looks.${value}`),
            }))}
            onChange={setLook}
            className="absolute top-3 left-3 shadow-xs"
          />

          <StageTools stage={stage} className="absolute right-3 bottom-3">
            <StageTool
              label={t("turning")}
              Icon={isTurning ? Pause : Play}
              isOn={isTurning}
              onClick={() => setIsTurning(!isTurning)}
              className="motion-reduce:hidden"
            />
            {isMetric && (
              <StageTool
                label={t("rulers")}
                Icon={Ruler}
                isOn={hasRulers}
                onClick={() => setHasRulers(!hasRulers)}
              />
            )}
          </StageTools>

          <p
            aria-hidden
            className={cn(
              "text-muted-foreground dark:text-foreground pointer-events-none absolute bottom-6 left-5 hidden text-sm transition-opacity duration-300 @lg/viewer:block",
              isTouched && "opacity-0",
            )}
          >
            {t("hint")}
          </p>
        </>
      )}

      {!stage && (
        <p
          role="status"
          className="bg-surface text-muted-foreground absolute bottom-3 left-3 flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm shadow-xs"
        >
          {hasFailed ? (
            t("error")
          ) : (
            <>
              <LoaderCircle
                aria-hidden
                className="size-4 motion-safe:animate-spin"
              />
              {t("loading")}
            </>
          )}
        </p>
      )}
    </div>
  );
}

export default ModelViewer;
