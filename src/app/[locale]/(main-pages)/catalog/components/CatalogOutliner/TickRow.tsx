import { pluralForm } from "@/src/business/utils/pluralForm";
import { Checkbox } from "@/src/shared/components/Checkbox";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { type ComponentProps, type ReactNode, useId } from "react";

type TickRowProps = Pick<
  ComponentProps<typeof Checkbox>,
  "checked" | "onCheckedChange"
> & {
  /** What it is called. */
  children: ReactNode;
  /** How many models it has. */
  count?: number;
  className?: string;
};

/** A line of the tree: all of it can be pressed. */
export function TickRow({
  children,
  count,
  className,
  ...checkbox
}: TickRowProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale();
  const id = useId();
  const countId = `${id}-count`;

  return (
    <div
      className={cn(
        "hover:bg-accent/60 has-data-[state=checked]:bg-accent flex h-8 items-center rounded-md pr-2 pl-2 transition-colors pointer-coarse:h-11",
        className,
      )}
    >
      <Checkbox
        id={id}
        aria-describedby={count === undefined ? undefined : countId}
        className="size-4"
        {...checkbox}
      />
      <label
        htmlFor={id}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center pl-2.5 text-sm"
      >
        <span className="truncate">{children}</span>
      </label>
      {count !== undefined && (
        <span className="text-muted-foreground font-mono text-xs tabular-nums">
          <span aria-hidden>{count}</span>
          <span id={countId} className="sr-only">
            {t("count", { count, form: pluralForm(count, locale) })}
          </span>
        </span>
      )}
    </div>
  );
}
