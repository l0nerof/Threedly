import { PEBBLE_CLAYS } from "@/src/business/constants/clay";
import type { PebbleSpec } from "@/src/business/utils/clay/pebbles";
import { cn } from "@/src/shared/utils/cn";

type ClayPebbleProps = {
  className?: string;
  pebble: Pick<PebbleSpec, "shape" | "tone">;
};

/** Hidden until a scene from `utils/clay` gives it a size and a place. */
function ClayPebble({ className, pebble: { shape, tone } }: ClayPebbleProps) {
  return (
    <span
      hidden
      data-shape={shape ?? 0}
      className={cn("clay-pebble", PEBBLE_CLAYS[tone - 1], className)}
    />
  );
}

export default ClayPebble;
