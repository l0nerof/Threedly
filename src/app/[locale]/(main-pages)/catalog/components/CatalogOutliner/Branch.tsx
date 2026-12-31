import { ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Collapsible } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { TickRow } from "./TickRow";

type BranchProps = Pick<
  ComponentProps<typeof TickRow>,
  "checked" | "count" | "onCheckedChange"
> & {
  name: string;
  isOpenAtFirst: boolean;
  /** What is in it: rows. */
  children: ReactNode;
};

/** A group of the tree with its categories, which can be folded away. */
export function Branch({ name, isOpenAtFirst, children, ...row }: BranchProps) {
  const t = useTranslations("Catalog.filters.category");

  return (
    <Collapsible.Root defaultOpen={isOpenAtFirst}>
      <div className="-ml-6 flex items-center">
        <Collapsible.Trigger
          aria-label={t("branch", { name })}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 group/fold flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-3 pointer-coarse:h-11"
        >
          <ChevronRightIcon
            aria-hidden
            className="size-4 transition-transform duration-200 group-data-[state=open]/fold:rotate-90 motion-reduce:transition-none"
          />
        </Collapsible.Trigger>
        <TickRow {...row} className="flex-1 font-medium">
          {name}
        </TickRow>
      </div>
      <Collapsible.Content className="motion-safe:data-[state=closed]:animate-collapsible-up motion-safe:data-[state=open]:animate-collapsible-down overflow-hidden">
        <div className="ml-4 border-l pl-2">{children}</div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
