import { publicationEditorSteps } from "@/src/business/constants/modelPublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import {
  type PublicationReadiness,
  isPublicationStepDone,
} from "@/src/business/utils/modelPublicationEditor";
import { Button } from "@/src/shared/components/Button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

type StepNavProps = {
  readiness: PublicationReadiness;
  steps: PublicationSteps;
};

/** Back and on from the open step. */
function StepNav({ readiness, steps }: StepNavProps) {
  const t = useTranslations("Profile.uploads.editor.steps");
  const index = publicationEditorSteps.indexOf(steps.current);
  const previous = publicationEditorSteps.at(Math.max(index - 1, 0));
  const next = publicationEditorSteps.at(index + 1);

  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-6">
      {previous && index > 0 && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => steps.goTo(previous)}
        >
          <ArrowLeft aria-hidden />
          {t("back")}
        </Button>
      )}
      {next && (
        <Button
          type="button"
          variant={
            isPublicationStepDone(steps.current, readiness)
              ? "default"
              : "outline"
          }
          onClick={() => steps.goTo(next)}
          className="ml-auto"
        >
          {t("next", { step: t(next) })}
          <ArrowRight aria-hidden />
        </Button>
      )}
    </div>
  );
}

export default StepNav;
