import { downloadMarks } from "@/src/business/utils/downloadMarks";
import { cn } from "@/src/shared/utils/cn";

type DownloadMarksProps = {
  left: number;
  limit: number;
  /** Stands out the one that would be used next. */
  isNextMarked?: boolean;
};

/**
 * The month's downloads in a row, the used ones faded. The words beside it say
 * the same.
 */
function DownloadMarks({
  isNextMarked = false,
  left,
  limit,
}: DownloadMarksProps) {
  const { count, used } = downloadMarks(left, limit);

  return (
    <div
      aria-hidden
      className="motion-safe:animate-in motion-safe:fade-in flex h-2 gap-0.75 duration-300"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex-1 rounded-[1px]",
            index < used
              ? "bg-foreground/15"
              : index === used && isNextMarked
                ? "bg-primary"
                : "bg-foreground/45",
          )}
        />
      ))}
    </div>
  );
}

export default DownloadMarks;
