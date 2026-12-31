import type { LiveStage } from "@/src/business/utils/stage/liveStage";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import {
  type LucideIcon,
  RotateCcw,
  RotateCw,
  ScanSearch,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/** An eighth of a turn for a press of a button. */
const TURN = Math.PI / 4;
const ZOOM = 1.25;
/** Where all the tools would not fit in a row, a finger turns the model. */
const TURN_TOOL = "@max-md/viewer:hidden";

type StageToolProps = {
  Icon: LucideIcon;
  label: string;
  onClick: () => void;
  className?: string;
  /** Only for what goes on and off. */
  isOn?: boolean;
};

export function StageTool({
  Icon,
  className,
  isOn,
  label,
  onClick,
}: StageToolProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={isOn}
      title={label}
      onClick={onClick}
      className={cn(
        "aria-pressed:bg-primary/14 aria-pressed:text-primary",
        className,
      )}
    >
      <Icon aria-hidden />
    </Button>
  );
}

type StageToolsProps = {
  stage: LiveStage;
  className?: string;
  /** More tools, after the ones for the camera. */
  children?: ReactNode;
};

/** Moves the camera of a stage without a pointer. */
function StageTools({ children, className, stage }: StageToolsProps) {
  const t = useTranslations("ModelViewer");

  return (
    <div
      role="group"
      aria-label={t("tools")}
      className={cn(
        "bg-surface flex gap-0.5 rounded-lg border p-0.5",
        className,
      )}
    >
      <StageTool
        label={t("turnLeft")}
        Icon={RotateCcw}
        onClick={() => stage.move({ azimuth: TURN })}
        className={TURN_TOOL}
      />
      <StageTool
        label={t("turnRight")}
        Icon={RotateCw}
        onClick={() => stage.move({ azimuth: -TURN })}
        className={TURN_TOOL}
      />
      <StageTool
        label={t("zoomOut")}
        Icon={ZoomOut}
        onClick={() => stage.move({ zoom: 1 / ZOOM })}
      />
      <StageTool
        label={t("zoomIn")}
        Icon={ZoomIn}
        onClick={() => stage.move({ zoom: ZOOM })}
      />
      <StageTool
        label={t("reset")}
        Icon={ScanSearch}
        onClick={() => stage.reset()}
      />
      {children}
    </div>
  );
}

export default StageTools;
