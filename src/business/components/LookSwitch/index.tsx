import type { StageLook } from "@/src/business/utils/stage/looks";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";

const LOOKS: StageLook[] = ["render", "clay", "wire"];

type LookSwitchProps = {
  look: StageLook;
  onChange: (look: StageLook) => void;
  className?: string;
};

/** Rendered, in plain clay or in wires, like the shading of a 3D editor. */
function LookSwitch({ className, look, onChange }: LookSwitchProps) {
  const t = useTranslations("ModelViewer.looks");

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn("bg-muted flex gap-0.5 rounded-lg p-0.5", className)}
    >
      {LOOKS.map((value) => (
        <Button
          key={value}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={value === look}
          onClick={() => onChange(value)}
          className="aria-pressed:bg-surface-elevated text-muted-foreground aria-pressed:text-foreground rounded-md aria-pressed:shadow-xs"
        >
          {t(value)}
        </Button>
      ))}
    </div>
  );
}

export default LookSwitch;
