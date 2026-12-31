import { Badge } from "@/src/shared/components/Badge";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type UploadRowProps = {
  titleId: string;
  title: ReactNode;
  /** Fills the well on the left. */
  picture: ReactNode;
  /** A word on its pale clay. */
  status?: { label: string; tone: string };
  details: ReactNode;
  /** What to do with it: `UploadRowActions` and `UploadRowNotes`. */
  children: ReactNode;
};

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
      className="bg-surface inset-shadow-puff grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 rounded-4xl border p-2 shadow-xs md:grid-cols-[auto_minmax(0,1fr)_auto] md:pr-5"
    >
      <div className="bg-muted relative grid size-20 place-items-center overflow-hidden rounded-3xl sm:size-24">
        {picture}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1.5 pr-2 md:pr-0">
        <h3
          id={titleId}
          className="text-base leading-snug font-semibold tracking-normal wrap-anywhere sm:text-lg"
        >
          {title}
        </h3>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
          {status && (
            <Badge
              variant="outline"
              className={cn("px-2.5 py-1 font-semibold", status.tone)}
            >
              {status.label}
            </Badge>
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
