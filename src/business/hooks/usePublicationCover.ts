"use client";

import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import { useEffect, useRef, useState } from "react";

export type PublicationCover = ReturnType<typeof usePublicationCover>;

/** The picture of a draft's cover: the file just chosen, or else the saved one. */
export function usePublicationCover({
  files,
  run,
  saved,
  selectFile,
}: PublicationEditorHandle) {
  const [chosen, setChosen] = useState<{ file: File; url: string } | null>(
    null,
  );
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const chosenUrl = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (chosenUrl.current) URL.revokeObjectURL(chosenUrl.current);
    },
    [],
  );

  function select(file: File | null) {
    const isTaken = selectFile("cover", file);
    if (isTaken && file) {
      if (chosenUrl.current) URL.revokeObjectURL(chosenUrl.current);
      chosenUrl.current = URL.createObjectURL(file);
      setChosen({ file, url: chosenUrl.current });
    }
    return isTaken;
  }

  // A chosen picture stays on after it is saved: the saved one has to load.
  const isChosen =
    chosen !== null &&
    (files.cover
      ? files.cover === chosen.file
      : saved?.cover?.name === chosen.file.name &&
        saved.cover.size === chosen.file.size);
  const src = isChosen ? chosen.url : (saved?.coverUrl ?? null);

  return {
    src,
    hasFailed: src !== null && src === failedSrc,
    /** Not sent yet, so there is no other address to ask for. */
    isLocal: files.cover !== null,
    fail: () => setFailedSrc(src),
    /** The address of a saved cover lives for a minute: this asks for another. */
    refresh: async () => {
      await run("reload");
      setFailedSrc(null);
    },
    select,
  };
}
