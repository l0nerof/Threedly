import { Skeleton } from "@/src/shared/components/Skeleton";
import type { ReactNode } from "react";

type ListHeaderProps = {
  title: string;
  /** How much there is now, in words. */
  count?: string;
  /** Whether the count is still to come. */
  isLoading: boolean;
  /** What lives behind the title: it takes the whole band. */
  children: ReactNode;
};

/** What the list is of, and how much of it the filters leave. */
export function ListHeader({
  title,
  count,
  isLoading,
  children,
}: ListHeaderProps) {
  return (
    <div
      data-region-track
      className="bg-stage relative isolate overflow-clip border-b pt-14"
    >
      {children}
      <header className="pointer-events-none relative container flex h-72 flex-col justify-between gap-1.5 py-6 md:h-60 md:justify-end">
        <h1 className="max-w-md text-4xl leading-none text-balance sm:text-5xl">
          {title}
        </h1>
        <div
          aria-live="polite"
          className="text-muted-foreground font-mono text-sm"
        >
          {isLoading ? <Skeleton className="h-5 w-24" /> : count}
        </div>
      </header>
    </div>
  );
}
