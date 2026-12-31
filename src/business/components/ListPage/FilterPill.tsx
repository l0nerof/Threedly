import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Checkbox } from "radix-ui";
import type { ComponentProps } from "react";

/** A checkbox in the shape of a button: ink while it is on. */
export function FilterPill({
  className,
  ...props
}: ComponentProps<typeof Checkbox.Root>) {
  return (
    <Button
      asChild
      variant="outline"
      size="sm"
      className={cn(
        "data-[state=checked]:bg-foreground data-[state=checked]:text-background data-[state=checked]:border-foreground",
        className,
      )}
    >
      <Checkbox.Root {...props} />
    </Button>
  );
}
