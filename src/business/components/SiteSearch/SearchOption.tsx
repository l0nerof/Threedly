import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type SearchOptionProps = {
  id: string;
  href: string;
  isActive: boolean;
  /** The mouse points at it. */
  onPoint: () => void;
  onFollow: () => void;
  /** 56 px square: a cover, a portrait or an icon. */
  picture: ReactNode;
  title: ReactNode;
  caption?: ReactNode;
  note?: ReactNode;
};

/** A result: a link, so that it also opens in a new tab. */
export function SearchOption({
  id,
  href,
  isActive,
  onPoint,
  onFollow,
  picture,
  title,
  caption,
  note,
}: SearchOptionProps) {
  return (
    <Link
      id={id}
      role="option"
      aria-selected={isActive}
      tabIndex={-1}
      href={href}
      onClick={onFollow}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse" && !isActive) onPoint();
      }}
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-2xl p-1.5 pr-3 outline-none",
        isActive && "bg-muted",
      )}
    >
      {picture}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{title}</span>
        {caption && (
          <span className="text-muted-foreground truncate text-sm">
            {caption}
          </span>
        )}
      </span>
      {note}
    </Link>
  );
}
