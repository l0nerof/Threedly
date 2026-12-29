import { Skeleton } from "@/src/shared/components/Skeleton";

type ListHeaderProps = {
  title: string;
  /** How much there is now, in words. */
  count?: string;
  /** Whether the count is still to come. */
  isLoading: boolean;
};

/** What the list is of, and how much of it the filters leave. */
export function ListHeader({ title, count, isLoading }: ListHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
      <h1 className="text-4xl text-balance sm:text-6xl lg:text-7xl">{title}</h1>
      <div
        aria-live="polite"
        className="text-muted-foreground pb-1.5 font-semibold"
      >
        {isLoading ? <Skeleton className="h-6 w-24" /> : count}
      </div>
    </header>
  );
}
