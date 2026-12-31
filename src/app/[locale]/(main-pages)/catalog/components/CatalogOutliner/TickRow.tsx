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
        "hover:bg-accent/60 has-data-[state=checked]:bg-accent flex min-h-8 items-center rounded-md px-2 transition-colors pointer-coarse:min-h-11",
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
        className="flex min-w-0 flex-1 cursor-pointer items-center self-stretch py-1.5 pl-2.5 text-sm wrap-anywhere"
      >
        {children}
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
