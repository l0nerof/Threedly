import { ChevronsLeftRight } from "lucide-react";
import type { KeyboardEvent, PointerEvent } from "react";

/** The line never goes off the picture (percent of its width). */
const MIN = 4;
const MAX = 96;
const STEP = 4;

type SplitLineProps = {
  label: string;
  /** What is seen on the left of it, and on the right. */
  names: [string, string];
  /** Percent of the width of the picture. */
  split: number;
  onChange: (split: number) => void;
};

/** The line between two looks of one model, to drag or to move with arrows. */
function SplitLine({ label, names, split, onChange }: SplitLineProps) {
  const move = (to: number) => onChange(Math.min(Math.max(to, MIN), MAX));

  const pull = (event: PointerEvent<HTMLElement>) => {
    const line = event.currentTarget;
    const box = line.parentElement?.getBoundingClientRect();
    if (!box || !line.hasPointerCapture(event.pointerId)) return;
    move(((event.clientX - box.left) / box.width) * 100);
  };

  const press = (event: KeyboardEvent) => {
    const steps: Partial<Record<string, number>> = {
      ArrowLeft: split - STEP,
      ArrowDown: split - STEP,
      ArrowRight: split + STEP,
      ArrowUp: split + STEP,
      Home: MIN,
      End: MAX,
    };
    const to = steps[event.key];
    if (to === undefined) return;
    event.preventDefault();
    move(to);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={Math.round(split)}
      style={{ left: `${split}%` }}
      onKeyDown={press}
      onPointerDown={(event) =>
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      onPointerMove={pull}
      className="group/split absolute inset-y-0 -ml-5.5 w-11 cursor-ew-resize touch-pan-y outline-none"
    >
      <span className="bg-primary absolute inset-y-0 left-1/2 w-px" />
      <span className="bg-surface group-hover/split:bg-surface-elevated group-focus-visible/split:ring-ring/50 absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-lg border shadow-sm group-focus-visible/split:ring-3">
        <ChevronsLeftRight aria-hidden className="size-4" />
      </span>
      <span className="absolute top-16 right-1/2 mr-2 font-mono text-xs whitespace-nowrap">
        {names[0]}
      </span>
      <span className="absolute top-16 left-1/2 ml-2 font-mono text-xs whitespace-nowrap">
        {names[1]}
      </span>
    </div>
  );
}

export default SplitLine;
