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

/** An open step. The closed ones stay on the page with their fields. */
function StepPanel({ step, steps, title, intro, children }: StepPanelProps) {
  const titleId = steps.titleId(step);

  return (
    <section
      hidden={step !== steps.current}
      aria-labelledby={titleId}
      className="flex flex-col gap-5 p-4 transition-opacity duration-300 sm:p-6 motion-safe:starting:opacity-0"
    >
      <div className="flex flex-col gap-1.5">
        <h2
          id={titleId}
          tabIndex={-1}
          className="text-xl outline-none sm:text-2xl"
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
