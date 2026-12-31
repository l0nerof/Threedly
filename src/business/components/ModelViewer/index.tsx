"use client";

import AxisGizmo from "@/src/business/components/AxisGizmo";
import LookSwitch from "@/src/business/components/LookSwitch";
import { useMotion } from "@/src/business/hooks/useMotion";
import type { LiveStage } from "@/src/business/utils/stage/liveStage";
import type { StageLook } from "@/src/business/utils/stage/looks";
import type { StageSide } from "@/src/business/utils/stage/modelStage";
import { AXIS_VIEWS, placeAxes } from "@/src/business/utils/stage/placeAxes";
import { placeRulers } from "@/src/business/utils/stage/placeRulers";
import { stageColors } from "@/src/business/utils/stage/stageColors";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import {
  LoaderCircle,
  type LucideIcon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Ruler,
  ScanSearch,
  SquareSplitHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import type { Object3D } from "three";
import SplitLine from "./SplitLine";

const SIDES: StageSide[] = ["width", "depth", "height"];
/** As in a 3D editor: X goes across, Y towards the front and Z up. */
const AXES = [
  { axis: "X", side: "width", className: "text-axis-x" },
  { axis: "Y", side: "depth", className: "text-axis-y" },
  { axis: "Z", side: "height", className: "text-axis-z" },
] as const;
/** An eighth of a turn for a press of a button. */
const TURN = Math.PI / 4;
const ZOOM = 1.25;
/** Where all the tools would not fit in a row, a finger turns the model. */
const TURN_TOOL = "@max-md/viewer:hidden";

type ModelViewerProps = {
  title: string;
  /** The address of a GLB, or a model that is read already. */
  source: string | Object3D;
  /** On show until the model is, and instead of it when it cannot be. */
  cover?: ReactNode;
  /** The file is in metres, so its size can be told. */
  isMetric?: boolean;
  className?: string;
  /** The stage once the model is on it. */
  ref?: Ref<LiveStage>;
};

/** A model to look at from all around, in one or two looks, with its size. */
function ModelViewer({
  title,
  source,
  cover,
  isMetric = true,
  className,
  ref,
}: ModelViewerProps) {
  const t = useTranslations("ModelViewer");
  const { resolvedTheme } = useTheme();
  const { isCalm, isPlaying, toggle: toggleMotion } = useMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const rulersRef = useRef<HTMLDivElement>(null);
  const axesRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<LiveStage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isTouched, setIsTouched] = useState(false);
  const [look, setLook] = useState<StageLook>("render");
  const [hasRulers, setHasRulers] = useState(false);
  /** Where the line between two looks is (percent), or null for one look. */
  const [split, setSplit] = useState<number | null>(null);
  const otherLook = look === "wire" ? "render" : "wire";

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let isGone = false;
    let live: LiveStage | null = null;
    const fail = () => {
      live?.destroy();
      live = null;
      if (isGone) return;
      setStage(null);
      setHasFailed(true);
    };

    const start = async () => {
      const [{ LiveStage }, { loadModel }] = await Promise.all([
        import("@/src/business/utils/stage/liveStage"),
        import("@/src/business/utils/stage/loadModel"),
      ]);
      const model =
        typeof source === "string" ? await loadModel(source) : source;
      if (isGone) return;
      live = new LiveStage(host, {
        onLost: fail,
        onDraw: (rulers, view) => {
          if (rulersRef.current) placeRulers(rulersRef.current, rulers);
          if (axesRef.current) placeAxes(axesRef.current, view);
        },
      });
      live.setColors(stageColors(host));
      live.setGrid(true);
      live.show(model);
      setStage(live);
    };
    start().catch(fail);

    return () => {
      isGone = true;
      live?.destroy();
      setStage(null);
      setHasFailed(false);
    };
  }, [source]);

  useEffect(() => {
    if (!stage || !ref) return;
    if (typeof ref === "function") return ref(stage);
    ref.current = stage;
    return () => {
      ref.current = null;
    };
  }, [stage, ref]);

  useEffect(() => {
    if (!stage) return;
    // The theme's class comes to the page after this effect.
    const frame = requestAnimationFrame(() => {
      if (hostRef.current) stage.setColors(stageColors(hostRef.current));
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, stage]);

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

  const tool = (
    label: string,
    Icon: LucideIcon,
    onClick: () => void,
    ownClassName?: string,
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={ownClassName}
    >
      <Icon aria-hidden />
    </Button>
  );

  const toggle = (
    label: string,
    Icon: LucideIcon,
    isOn: boolean,
    onClick: () => void,
    ownClassName?: string,
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={isOn}
      title={label}
      onClick={onClick}
      className={cn("aria-pressed:bg-accent", ownClassName)}
    >
      <Icon aria-hidden />
    </Button>
  );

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

          <div className="absolute top-3 left-3 flex gap-1.5">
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
              className="aria-pressed:bg-surface-elevated aria-pressed:border-primary h-9.5"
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

          <div
            role="group"
            aria-label={t("tools")}
            className="bg-surface absolute right-3 bottom-3 flex gap-0.5 rounded-lg border p-0.5"
          >
            {tool(
              t("turnLeft"),
              RotateCcw,
              () => stage.move({ azimuth: TURN }),
              TURN_TOOL,
            )}
            {tool(
              t("turnRight"),
              RotateCw,
              () => stage.move({ azimuth: -TURN }),
              TURN_TOOL,
            )}
            {tool(t("zoomOut"), ZoomOut, () => stage.move({ zoom: 1 / ZOOM }))}
            {tool(t("zoomIn"), ZoomIn, () => stage.move({ zoom: ZOOM }))}
            {tool(t("reset"), ScanSearch, () => stage.reset())}
            {toggle(
              t("turning"),
              isPlaying ? Pause : Play,
              isPlaying,
              toggleMotion,
              "motion-reduce:hidden",
            )}
            {isMetric &&
              toggle(t("rulers"), Ruler, hasRulers, () =>
                setHasRulers(!hasRulers),
              )}
          </div>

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
