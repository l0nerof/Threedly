import type { StageLook } from "@/src/business/utils/stage/looks";
import { Segments } from "@/src/shared/components/Segments";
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
    <Segments
      label={t("label")}
      value={look}
      options={LOOKS.map((value) => ({
        value,
        label: t(value),
        hint: t(`hints.${value}`),
      }))}
      onChange={onChange}
      className={className}
    />
  );
}

export default LookSwitch;
