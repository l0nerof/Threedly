import { publicationEditorSteps } from "@/src/business/constants/modelPublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import {
  type PublicationReadiness,
  isPublicationStepDone,
} from "@/src/business/utils/modelPublicationEditor";
import { cn } from "@/src/shared/utils/cn";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

type EditorStepsProps = {
  readiness: PublicationReadiness;
  steps: PublicationSteps;
};

/** The way to a publication: four tabs of the editor's window, in any order. */
function EditorSteps({
  readiness,
  steps: { barRef, current, open },
}: EditorStepsProps) {
  const t = useTranslations("Profile.uploads.editor.steps");

  return (
    <nav ref={barRef} aria-label={t("label")} className="scroll-mt-14 border-b">
      <ol className="grid grid-cols-4 divide-x">
        {publicationEditorSteps.map((step, index) => {
          const isCurrent = step === current;
          const isDone = isPublicationStepDone(step, readiness);

          return (
            <li key={step}>
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                aria-label={isDone ? `${t(step)}, ${t("done")}` : undefined}
                onClick={() => open(step)}
                className="group/step text-muted-foreground hover:text-foreground aria-[current=step]:text-foreground focus-visible:ring-ring/50 relative flex w-full cursor-pointer flex-col items-center gap-1.5 px-0.5 py-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-inset sm:flex-row sm:gap-2.5 sm:px-5 sm:py-3.5 sm:text-sm"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-6 place-items-center rounded-md border font-mono text-xs transition-colors",
                    isCurrent
                      ? "bg-primary text-primary-foreground border-transparent"
                      : isDone
                        ? "bg-tone-green text-foreground border-transparent"
                        : "bg-surface-elevated",
                  )}
                >
                  {isDone && !isCurrent ? (
                    <Check className="size-4" />
                  ) : (
                    index + 1
                  )}
                </span>
                {t(step)}
                <span
                  aria-hidden
                  className="bg-primary absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 transition-[scale] duration-300 ease-out group-aria-[current=step]/step:scale-x-100 motion-reduce:transition-none"
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default EditorSteps;
