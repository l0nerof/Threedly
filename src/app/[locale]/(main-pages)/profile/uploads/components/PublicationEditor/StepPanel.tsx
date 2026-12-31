import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import type { PublicationEditorStep } from "@/src/business/types/modelPublicationEditor";
import type { ReactNode } from "react";

type StepPanelProps = {
  step: PublicationEditorStep;
  steps: PublicationSteps;
  title: string;
  intro: string;
  children: ReactNode;
};

/** A step's own paper. The closed ones stay on the page with their fields. */
function StepPanel({ step, steps, title, intro, children }: StepPanelProps) {
  const titleId = steps.titleId(step);

  return (
    <section
      hidden={step !== steps.current}
      aria-labelledby={titleId}
      className="bg-surface inset-shadow-puff ease-spring flex flex-col gap-6 rounded-4xl border p-5 shadow-sm transition-[opacity,translate] duration-500 sm:p-7 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0"
    >
      <div className="flex flex-col gap-2">
        <h2
          id={titleId}
          tabIndex={-1}
          className="text-2xl outline-none sm:text-3xl"
        >
          {title}
        </h2>
        <p className="text-muted-foreground max-w-prose text-pretty">{intro}</p>
      </div>
      {children}
    </section>
  );
}

export default StepPanel;
