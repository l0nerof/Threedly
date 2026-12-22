import { Skeleton } from "@/src/shared/components/Skeleton";

/** An empty card with the measures of `ModelCardShell`. */
function ModelCardSkeleton() {
  return (
    <div className="bg-surface rounded-3xl border p-1.5 sm:rounded-4xl sm:p-2">
      <Skeleton className="aspect-square rounded-2xl sm:rounded-3xl" />
      <div className="flex flex-col gap-1.5 px-2 py-3">
        <Skeleton className="h-5.5 w-4/5" />
        <Skeleton className="h-6 w-1/2" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-9 rounded-full pointer-coarse:h-11" />
        <Skeleton className="h-9 rounded-full pointer-coarse:h-11" />
      </div>
    </div>
  );
}

export default ModelCardSkeleton;
