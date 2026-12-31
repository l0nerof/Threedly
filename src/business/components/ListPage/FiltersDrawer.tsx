import { Badge } from "@/src/shared/components/Badge";
import { Button } from "@/src/shared/components/Button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/src/shared/components/Sheet";
import { cn } from "@/src/shared/utils/cn";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useId, useState } from "react";

type FiltersDrawerProps = {
  /** How many filters are on. */
  count: number;
  /** The form. It closes the drawer once its filters are applied. */
  children: (close: () => void) => ReactNode;
};

/** The button that opens the filters, and the drawer with them. */
export function FiltersDrawer({ count, children }: FiltersDrawerProps) {
  const t = useTranslations("List.filters");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-11">
          {/* On a phone the count takes its place: the sort needs the room. */}
          <SlidersHorizontalIcon
            aria-hidden
            className={cn("size-4", count > 0 && "max-md:hidden")}
          />
          {t("title")}
          {count > 0 && (
            <Badge className="min-w-5 px-1.5 font-mono">{count}</Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="corner"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-0 overflow-hidden sm:w-105"
      >
        {children(() => setIsOpen(false))}
      </SheetContent>
    </Sheet>
  );
}

type FiltersPanelProps = {
  /** The sections. What is picked in them waits for the main button. */
  children: ReactNode;
  isEmpty: boolean;
  /** Says what the picked filters would leave. */
  applyLabel: string;
  onClear: () => void;
  onApply: () => void;
};

/** What the drawer holds: its title, the sections and the two buttons. */
export function FiltersPanel({
  children,
  isEmpty,
  applyLabel,
  onClear,
  onApply,
}: FiltersPanelProps) {
  const t = useTranslations("List.filters");

  return (
    <>
      <div className="flex items-center justify-between border-b py-2 pr-2 pl-5">
        <SheetTitle className="text-base">{t("title")}</SheetTitle>
        <SheetClose asChild>
          <Button variant="ghost" size="icon" aria-label={t("close")}>
            <XIcon aria-hidden className="size-5" />
          </Button>
        </SheetClose>
      </div>

      <div className="flex min-h-0 flex-1 flex-col divide-y overflow-y-auto overscroll-contain px-5">
        {children}
      </div>

      <div className="flex gap-2 border-t p-3">
        <Button variant="ghost" disabled={isEmpty} onClick={onClear}>
          {t("clear")}
        </Button>
        <Button
          onClick={onApply}
          aria-live="polite"
          aria-atomic="true"
          className="flex-1"
        >
          {applyLabel}
        </Button>
      </div>
    </>
  );
}

export function FilterSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="flex flex-col gap-3 py-5"
    >
      <h3
        id={titleId}
        className="text-muted-foreground text-sm leading-tight font-medium tracking-normal"
      >
        {title}
      </h3>
      {children}
    </div>
  );
}
