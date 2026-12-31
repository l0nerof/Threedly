"use client";

import { useEffect } from "react";

/** A file dropped beside its place would open in the tab instead of the page. */
export function useRefuseDroppedFiles() {
  useEffect(() => {
    function refuse(event: DragEvent) {
      if (
        event.defaultPrevented ||
        !event.dataTransfer?.types.includes("Files")
      )
        return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "none";
    }

    window.addEventListener("dragover", refuse);
    window.addEventListener("drop", refuse);
    return () => {
      window.removeEventListener("dragover", refuse);
      window.removeEventListener("drop", refuse);
    };
  }, []);
}
