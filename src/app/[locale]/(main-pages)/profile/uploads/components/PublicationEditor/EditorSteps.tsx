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

/** The way to a publication: four pebbles on a groove, in any order. */
function EditorSteps({
  readiness,
  steps: { barRef, current, open },
}: EditorStepsProps) {
  const t = useTranslations("Profile.uploads.editor.steps");
  const passed =
    publicationEditorSteps.indexOf(current) /
    (publicationEditorSteps.length - 1);

  return (
    <nav ref={barRef} aria-label={t("label")} className="relative scroll-mt-24">
      <span
        aria-hidden
        className="bg-muted inset-shadow-pressed absolute inset-x-[12.5%] top-7 h-2 overflow-hidden rounded-full"
      >
        <span
          style={{ scale: `${passed} 1` }}
          className="bg-primary ease-spring block h-full origin-left rounded-full transition-[scale] duration-500 motion-reduce:transition-none"
        />
      </span>
      <ol className="relative grid grid-cols-4">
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
                className="group/step text-muted-foreground hover:text-foreground aria-[current=step]:text-foreground focus-visible:ring-ring/50 flex w-full cursor-pointer flex-col items-center gap-2.5 rounded-3xl px-0.5 pt-1.75 pb-2 text-xs font-semibold outline-none focus-visible:ring-[3px] sm:text-sm"
              >
                <span
                  aria-hidden
                  className={cn(
                    "ease-spring rounded-blob grid size-12.5 place-items-center text-xl font-extrabold transition-[scale,background-color,color] duration-450 group-active/step:scale-92 motion-reduce:transition-none",
                    isCurrent
                      ? "bg-primary text-primary-foreground inset-shadow-lip shadow-glow scale-110"
                      : [
                          "text-foreground inset-shadow-puff border shadow-xs",
                          isDone ? "bg-tone-green" : "bg-surface",
                        ],
                  )}
                >
                  {isDone && !isCurrent ? (
                    <Check className="size-5" strokeWidth={2.75} />
                  ) : (
                    index + 1
                  )}
                </span>
                {t(step)}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default EditorSteps;
