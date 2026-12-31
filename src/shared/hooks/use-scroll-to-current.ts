import { type RefObject, useEffect } from "react";

/**
 * Brings the current item of a row that scrolls sideways to its middle,
 * whenever `current` changes. Not scrollIntoView: it would move the page too,
 * which Back has to restore.
 */
export function useScrollToCurrent(
  rowRef: RefObject<HTMLElement | null>,
  current: string,
  selector = "[aria-current]",
) {
  useEffect(() => {
    const row = rowRef.current;
    const item = row?.querySelector<HTMLElement>(selector);
    if (row && item) {
      row.scrollLeft =
        item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2;
    }
  }, [rowRef, current, selector]);
}
