import { Skeleton } from "@/src/shared/components/Skeleton";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type ListHeaderProps = {
  title: string;
  /** How much there is now, in words. */
  count?: string;
  /** Whether the count is still to come. */
  isLoading: boolean;
  /** The page below goes from edge to edge, like the site's header. */
  isWide?: boolean;
  /** What lives behind the title: it takes the whole band. */
  children: ReactNode;
};

/** What the list is of, and how much of it the filters leave. */
export function ListHeader({
  title,
  count,
  isLoading,
  isWide = false,
  children,
}: ListHeaderProps) {
  return (
    <div
      data-region-track
      className="bg-studio relative isolate overflow-clip border-b pt-14"
    >
      {children}
      <header
        className={cn(
          "pointer-events-none relative flex h-72 flex-col justify-between gap-1.5 py-6 md:h-60 md:justify-end",
          isWide ? "px-4 sm:px-6 lg:px-9" : "container",
        )}
      >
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
