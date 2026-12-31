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
        "bg-surface flex gap-0.5 rounded-full border p-1",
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
          className="aria-pressed:bg-foreground aria-pressed:text-background flex-auto px-3"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export { Segments };
