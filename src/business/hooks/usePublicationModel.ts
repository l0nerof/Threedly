"use client";

import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { downloadPublicationSource } from "@/src/business/utils/modelPublicationSource";
import { getViewableModelExtension } from "@/src/business/utils/modelUpload";
import type {
  ModelUp,
  ReadModel,
} from "@/src/business/utils/stage/readModelFile";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export type PublicationModel = ReturnType<typeof usePublicationModel>;

/**
 * The model of a draft, read in this browser to be looked at. A chosen file is
 * read at once, a saved one is asked for by `read`: it may weigh 50 MB.
 */
export function usePublicationModel(
  { files, saved, selectFile }: PublicationEditorHandle,
  ownerId: string,
) {
  const queryClient = useQueryClient();
  const [askedId, setAskedId] = useState<string | null>(null);
  const source = publicationSource(files, saved);
  const extension = source && getViewableModelExtension(source.name);
  // By its name and size a chosen file is known after it is saved, too.
  const keyOf = (file: { name: string; size: number } | null) => [
    "publication-model",
    ownerId,
    file?.name,
    file?.size,
  ];
  const queryKey = keyOf(source);
  const { data, error, isFetching, refetch } = useQuery<
    ReadModel,
    Error & Partial<Pick<ReadModel, "missing">>
  >({
    queryKey,
    queryFn: async () => {
      if (!extension) throw new Error("There is nothing to read");
      const [file, { readModelFile }] = await Promise.all([
        files.source ??
          (saved?.source
            ? downloadPublicationSource(ownerId, saved.draft.id, saved.source)
            : Promise.reject(new Error("There is no saved file"))),
        import("@/src/business/utils/stage/readModelFile"),
      ]);
      return readModelFile(file, extension);
    },
    enabled:
      extension !== null &&
      (files.source !== null ||
        (!!saved?.source && saved.source.id === askedId)),
    // A file on this device is there without the network as well.
    networkMode: "always",
    retry: false,
    staleTime: Infinity,
    structuralSharing: false,
  });

  function select(file: File | null) {
    const isTaken = selectFile("source", file);
    // It may be another file that only looks the same from the outside.
    if (isTaken && file) queryClient.removeQueries({ queryKey: keyOf(file) });
    return isTaken;
  }

  async function turnUp(up: ModelUp) {
    const stage = await import("@/src/business/utils/stage/readModelFile");
    queryClient.setQueryData<ReadModel>(
      queryKey,
      (model) => model && stage.turnUp(model, up),
    );
  }

  return {
    /** Null until it is read, and when it cannot be. */
    data: (extension && data) || null,
    state: !source
      ? "empty"
      : !extension
        ? "unviewable"
        : data
          ? "ready"
          : isFetching
            ? "reading"
            : error
              ? "failed"
              : "saved",
    /** What the file lacks, when that is why it cannot be shown. */
    missing: (data ?? error)?.missing ?? [],
    /** Whether another try may help: it is not the file that is at fault. */
    canRetry: !!error && !error.missing,
    read: () => {
      if (error) void refetch();
      else setAskedId(saved?.source?.id ?? null);
    },
    select,
    turnUp,
  } as const;
}
