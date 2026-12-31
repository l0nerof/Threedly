"use client";

import AxisGizmo from "@/src/business/components/AxisGizmo";
import LookSwitch from "@/src/business/components/LookSwitch";
import StageTools, { StageTool } from "@/src/business/components/StageTools";
import { useModelStage } from "@/src/business/hooks/useModelStage";
import { useMotion } from "@/src/business/hooks/useMotion";
import type { StageLook } from "@/src/business/utils/stage/looks";
import type { StageSide } from "@/src/business/utils/stage/modelStage";
import { AXIS_VIEWS, placeAxes } from "@/src/business/utils/stage/placeAxes";
import { placeRulers } from "@/src/business/utils/stage/placeRulers";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import {
  LoaderCircle,
  Pause,
  Play,
  Ruler,
  SquareSplitHorizontal,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Object3D } from "three";
import SplitLine from "./SplitLine";

const SIDES: StageSide[] = ["width", "depth", "height"];
/** As in a 3D editor: X goes across, Y towards the front and Z up. */
const AXES = [
  { axis: "X", side: "width", className: "text-axis-x" },
  { axis: "Y", side: "depth", className: "text-axis-y" },
  { axis: "Z", side: "height", className: "text-axis-z" },
] as const;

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

/** A model to look at from all around, in one or two looks, with its size. */
function ModelViewer({
  title,
  source,
  cover,
  isMetric = true,
  className,
}: ModelViewerProps) {
  const t = useTranslations("ModelViewer");
  const { isCalm, isPlaying, toggle: toggleMotion } = useMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const rulersRef = useRef<HTMLDivElement>(null);
  const axesRef = useRef<HTMLDivElement>(null);
  const { hasFailed, stage } = useModelStage(hostRef, source, {
    onDraw: (rulers, view) => {
      if (rulersRef.current) placeRulers(rulersRef.current, rulers);
      if (axesRef.current) placeAxes(axesRef.current, view);
    },
  });
  const [isTouched, setIsTouched] = useState(false);
  const [look, setLook] = useState<StageLook>("render");
  const [hasRulers, setHasRulers] = useState(false);
  /** Where the line between two looks is (percent), or null for one look. */
  const [split, setSplit] = useState<number | null>(null);
  const otherLook = look === "wire" ? "render" : "wire";

  useEffect(() => {
    stage?.setTurning(isPlaying);
  }, [isPlaying, stage]);

  useEffect(() => {
    stage?.setLook(look, isCalm);
  }, [isCalm, look, stage]);

  useEffect(() => {
    stage?.setSplit(
      split === null ? null : { look: otherLook, divider: split / 100 },
    );
  }, [otherLook, split, stage]);

  const centimetres = (side: StageSide) =>
    Math.round((stage?.size[side] ?? 0) * 100);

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
                className="bg-surface text-foreground absolute top-0 left-0 rounded-md border px-1.5 py-0.5 font-mono text-xs whitespace-nowrap tabular-nums"
              >
                {t("centimetres", { value: centimetres(side) })}
              </span>
            ))}
          </div>
        )}
      </div>

      {stage && (
        <>
          {split !== null && (
            <SplitLine
              label={t("compareLine")}
              names={[t(`looks.${look}`), t(`looks.${otherLook}`)]}
              split={split}
              onChange={setSplit}
            />
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <LookSwitch
              look={look}
              onChange={setLook}
              className="bg-surface border"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={t("compare")}
              aria-pressed={split !== null}
              title={t("compare")}
              onClick={() => setSplit(split === null ? 50 : null)}
              className="aria-pressed:bg-surface-elevated aria-pressed:border-primary h-9.5 pointer-coarse:h-12.5"
            >
              <SquareSplitHorizontal aria-hidden />
              <span className="@max-md/viewer:hidden">{t("compare")}</span>
            </Button>
          </div>

          <div className="absolute bottom-3 left-3 flex items-end gap-3 @max-md/viewer:hidden">
            <AxisGizmo
              ref={axesRef}
              onFace={(axis) => stage.face(AXIS_VIEWS[axis])}
            />
            {isMetric && (
              <dl className="text-muted-foreground flex gap-3 pb-1.5 font-mono text-xs tabular-nums">
                {AXES.map(({ axis, className, side }) => (
                  <div key={axis} className="flex gap-1">
                    <dt className={className}>{axis}</dt>
                    <dd>{centimetres(side)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <StageTools stage={stage} className="absolute right-3 bottom-3">
            <StageTool
              label={t("turning")}
              Icon={isPlaying ? Pause : Play}
              isOn={isPlaying}
              onClick={toggleMotion}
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
              "text-muted-foreground pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-sm transition-opacity duration-300 @3xl/viewer:block",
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
          className="bg-surface text-muted-foreground absolute bottom-3 left-3 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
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
