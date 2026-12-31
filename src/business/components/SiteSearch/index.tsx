"use client";

import { Button } from "@/src/shared/components/Button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/Dialog";
import { cn } from "@/src/shared/utils/cn";
import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";
import { SearchPanel } from "./SearchPanel";
import { useSearchKeys } from "./useSearchKeys";

const subscribe = () => () => {};

function useIsApple() {
  return useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false,
  );
}

type SiteSearchProps = {
  className?: string;
};

/** An icon that opens the search of the whole site, on wide screens a field. */
export function SiteSearch({ className }: SiteSearchProps) {
  const t = useTranslations("Search");
  const [isOpen, setIsOpen] = useState(false);
  const isApple = useIsApple();
  useSearchKeys(isOpen, setIsOpen);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("title")}
          aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
          className={cn(
            "xl:bg-field xl:border-input xl:text-muted-foreground xl:hover:border-foreground/35 xl:hover:bg-control @container xl:justify-start xl:gap-2 xl:border xl:px-3 xl:font-normal",
            className,
          )}
        >
          <SearchIcon aria-hidden className="size-5 xl:size-4" />
          <span aria-hidden className="hidden flex-1 text-left xl:inline">
            <span className="@sm:hidden">{t("open")}</span>
            <span className="hidden @sm:inline">{t("title")}</span>
          </span>
          <kbd
            aria-hidden
            className="hidden font-mono text-xs xl:inline pointer-coarse:hidden"
          >
            {isApple ? "⌘ K" : "Ctrl K"}
          </kbd>
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="top-2.5 max-w-2xl translate-y-0 overflow-hidden md:top-[10dvh] md:max-h-[80dvh] lg:max-w-4xl"
      >
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <SearchPanel onLeave={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
