import { cn } from "@/src/shared/utils/cn";

/** More would be a crowd: the numbers say it all then. */
const MAX_PEBBLES = 100;
/** The last pebble drops in after this long (ms). */
const DROP_TIME = 420;

const PEBBLES = ["bg-chart-1", "bg-chart-3", "bg-chart-2", "bg-chart-4"];

type QuotaTrayProps = {
  limit: number;
  remaining: number;
};

/** The month's downloads as pebbles on a tray. A taken one leaves its dent. */
function QuotaTray({ limit, remaining }: QuotaTrayProps) {
  if (limit === 0 || limit > MAX_PEBBLES) {
    return null;
  }

  const size =
    limit <= 10
      ? "size-11 sm:size-14"
      : limit <= 40
        ? "size-7 sm:size-9"
        : "size-5 sm:size-6";

  return (
    <div
      aria-hidden
      className="bg-muted inset-shadow-pressed flex flex-wrap gap-2 rounded-3xl p-4 sm:gap-2.5 sm:p-5"
    >
      {Array.from({ length: limit }, (_, index) => (
        <span key={index} className={cn("relative", size)}>
          <span className="rounded-blob bg-background/35 dark:bg-surface/80 inset-shadow-pressed absolute inset-0" />
          {index < remaining && (
            <span
              style={{ animationDelay: `${(index / limit) * DROP_TIME}ms` }}
              className={cn(
                "rounded-blob inset-shadow-puff motion-safe:animate-in motion-safe:slide-in-from-top-3 motion-safe:zoom-in-75 motion-safe:fade-in fill-mode-backwards ease-spring absolute inset-0 shadow-xs duration-500",
                PEBBLES[index % PEBBLES.length],
              )}
            />
          )}
        </span>
      ))}
    </div>
  );
}

export default QuotaTray;
