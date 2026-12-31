import { Skeleton } from "@/src/shared/components/Skeleton";

/** An empty card with the measures of `ModelCardShell`. */
function ModelCardSkeleton() {
  return (
    <div className="bg-surface overflow-hidden rounded-2xl border">
      <Skeleton className="aspect-square rounded-none" />
      <div className="flex flex-col gap-1.5 p-3.5">
        <Skeleton className="h-5.5 w-4/5" />
        <Skeleton className="h-6 w-1/2" />
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 pb-3">
        <Skeleton className="h-8 rounded-lg pointer-coarse:h-11" />
        <Skeleton className="h-8 rounded-lg pointer-coarse:h-11" />
      </div>
    </div>
  );
}

export default ModelCardSkeleton;
