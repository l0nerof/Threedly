import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type UploadRowProps = {
  titleId: string;
  title: ReactNode;
  /** Fills the well on the left. */
  picture: ReactNode;
  /** A word with a dot of its colour. */
  status?: { label: string; dot: string };
  details: ReactNode;
  /** What to do with it: `UploadRowActions` and `UploadRowNotes`. */
  children: ReactNode;
};

/** Holds rows, in one panel. */
export const UPLOAD_ROWS =
  "bg-surface divide-y overflow-hidden rounded-2xl border";

/** A draft or a model of one's own: its picture, what it is, what to do. */
export function UploadRow({
  titleId,
  title,
  picture,
  status,
  details,
  children,
}: UploadRowProps) {
  return (
    <article
      aria-labelledby={titleId}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 p-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:pr-4"
    >
      <div className="bg-stage text-muted-foreground relative grid size-16 place-items-center overflow-hidden rounded-lg">
        {picture}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1.5 pr-2 md:pr-0">
        <h3
          id={titleId}
          className="text-sm leading-snug font-medium tracking-normal wrap-anywhere"
        >
          {title}
        </h3>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
          {status && (
            <span className="text-foreground flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn("size-1.5 rounded-full", status.dot)}
              />
              {status.label}
            </span>
          )}
          {details}
        </div>
      </div>
      {children}
    </article>
  );
}

/** Beside the title, or under it on a phone. */
export function UploadRowActions({ children }: { children: ReactNode }) {
  return (
    <div className="col-span-full flex flex-wrap items-center gap-2 px-1 pt-3 pb-1 md:col-span-1 md:p-0">
      {children}
    </div>
  );
}

/** What went wrong or still goes on, under the whole row. */
export function UploadRowNotes({ children }: { children: ReactNode }) {
  return (
    <div className="col-span-full flex flex-col items-start gap-2 px-2 pt-3 pb-2 text-sm empty:hidden">
      {children}
    </div>
  );
}
