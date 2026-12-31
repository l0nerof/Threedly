import type { StageAxis } from "@/src/business/utils/stage/placeAxes";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import type { Ref } from "react";

const AXES = [
  { axis: "x", view: "side", className: "text-axis-x" },
  { axis: "y", view: "front", className: "text-axis-y" },
  { axis: "z", view: "top", className: "text-axis-z" },
] as const;

type AxisGizmoProps = {
  /** `placeAxes` turns what is inside. */
  ref: Ref<HTMLDivElement>;
  onFace: (axis: StageAxis) => void;
  className?: string;
};

/** Which way the model is turned. An axis shows it from its own side. */
function AxisGizmo({ ref, className, onFace }: AxisGizmoProps) {
  const t = useTranslations("ModelViewer.views");

  return (
    <div
      ref={ref}
      role="group"
      aria-label={t("label")}
      className={cn("relative size-20", className)}
    >
      <svg
        aria-hidden
        viewBox="-40 -40 80 80"
        className="absolute inset-0 size-full"
      >
        {AXES.map(({ axis, className }) => (
          <line
            key={axis}
            data-axis={axis}
            stroke="currentColor"
            strokeWidth={1.5}
            className={className}
          />
        ))}
      </svg>
      {AXES.map(({ axis, className, view }) => (
        <button
          key={axis}
          type="button"
          data-axis={axis}
          aria-label={t(view)}
          title={t(view)}
          onClick={() => onFace(axis)}
          className={cn(
            "bg-surface hover:bg-surface-elevated focus-visible:ring-ring/50 absolute top-1/2 left-1/2 -m-3 grid size-6 cursor-pointer place-items-center rounded-full border-2 border-current outline-none focus-visible:ring-3",
            className,
          )}
        >
          <span className="text-foreground font-mono text-xs leading-none font-medium uppercase">
            {axis}
          </span>
        </button>
      ))}
    </div>
  );
}

export default AxisGizmo;
