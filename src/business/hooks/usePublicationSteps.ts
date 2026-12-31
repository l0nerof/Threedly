"use client";

import { PUBLICATION_FIELD_STEPS } from "@/src/business/constants/modelPublicationEditor";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type {
  PublicationEditorStep,
  PublicationReadinessField,
} from "@/src/business/types/modelPublicationEditor";
import { firstOpenPublicationStep } from "@/src/business/utils/modelPublicationEditor";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type PublicationSteps = ReturnType<typeof usePublicationSteps>;

type StepMemory = {
  step: PublicationEditorStep;
  /** Whether the draft was new when the editor opened. */
  isNew: boolean;
};

const stepQueryKey = (draftId?: string) => ["publication-editor-step", draftId];

/** Which step of the editor is open, and the ways to the others. */
export function usePublicationSteps({
  readiness,
  saved,
}: PublicationEditorHandle) {
  const id = useId();
  const queryClient = useQueryClient();
  const barRef = useRef<HTMLElement>(null);
  const draftId = saved?.draft.id;
  const [isNew] = useState(!saved);
  const [memory] = useState(() =>
    queryClient.getQueryData<StepMemory>(stepQueryKey(draftId)),
  );
  const [current, setCurrent] = useState(
    () => memory?.step ?? firstOpenPublicationStep(readiness),
  );

  // The first save takes a new draft to its own page, where the editor starts
  // anew: it goes on from the step remembered here.
  useEffect(() => {
    if (draftId)
      queryClient.setQueryData<StepMemory>(stepQueryKey(draftId), {
        step: current,
        isNew,
      });
  }, [current, draftId, isNew, queryClient]);

  const titleId = (step: PublicationEditorStep) => `${id}-${step}-title`;
  const fieldId = (field: PublicationReadinessField) => `${id}-${field}`;

  /** From the bar, which keeps the focus. */
  function open(step: PublicationEditorStep) {
    flushSync(() => setCurrent(step));
    // Pressed below the fold, the new step would begin above the screen.
    barRef.current?.scrollIntoView({ block: "nearest" });
  }

  /** From a button that goes away with its step: the new title has the focus. */
  function goTo(step: PublicationEditorStep) {
    open(step);
    document.getElementById(titleId(step))?.focus({ preventScroll: true });
  }

  /** To the field that a requirement is about. */
  function goToField(field: PublicationReadinessField) {
    goTo(PUBLICATION_FIELD_STEPS[field]);
    const control = document.getElementById(fieldId(field));
    control?.scrollIntoView({ block: "center" });
    control?.focus({ preventScroll: true });
  }

  return {
    barRef,
    current,
    fieldId,
    goTo,
    goToField,
    /** Whether the first save has just brought the draft to this page. */
    isAfterFirstSave: memory?.isNew ?? false,
    open,
    titleId,
  };
}
