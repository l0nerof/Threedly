import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";

type SegmentsProps<Value extends string> = {
  /** Names the choice for screen readers. */
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
  className?: string;
};

/** One of a few short options, all of them in sight. */
function Segments<Value extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentsProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "bg-muted dark:bg-background flex gap-0.5 rounded-lg p-0.5",
        className,
      )}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="aria-pressed:bg-surface-elevated dark:aria-pressed:bg-muted text-muted-foreground aria-pressed:text-foreground flex-auto rounded-md aria-pressed:shadow-xs"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export { Segments };
