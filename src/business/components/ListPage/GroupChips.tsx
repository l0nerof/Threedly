import type { CategoryGroupOption } from "@/src/business/types/category";
import { Link } from "@/src/i18n/routing";
import { useScrollToCurrent } from "@/src/shared/hooks/use-scroll-to-current";
import { useTranslations } from "next-intl";
import { type ReactNode, useRef } from "react";

type GroupChipProps = {
  children: ReactNode;
  href: string;
  isCurrent: boolean;
  onPick: () => void;
};

function GroupChip({ children, href, isCurrent, onPick }: GroupChipProps) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        prefetch={false}
        // The list asks for what it shows by itself, so the page stays.
        onNavigate={(event) => {
          event.preventDefault();
          onPick();
        }}
        aria-current={isCurrent ? "true" : undefined}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 aria-[current]:border-primary aria-[current]:text-foreground relative flex h-11 items-center border-b-2 border-transparent px-1 text-sm font-medium whitespace-nowrap transition-colors outline-none after:absolute after:-inset-x-2.5 after:inset-y-0 focus-visible:rounded-md focus-visible:ring-3"
      >
        {children}
      </Link>
    </li>
  );
}

type GroupChipsProps = {
  groups: Pick<CategoryGroupOption, "label" | "value">[];
  /** The picked groups. */
  current: string[];
  /** Whether the list is of every group. */
  isWhole: boolean;
  /** Null for every group. */
  hrefFor: (group: string | null) => string;
  onPick: (group: string | null) => void;
};

/** The category groups as links that narrow the list to one of them. */
export function GroupChips({
  groups,
  current,
  isWhole,
  hrefFor,
  onPick,
}: GroupChipsProps) {
  const t = useTranslations("List");
  const listRef = useRef<HTMLUListElement>(null);
  useScrollToCurrent(listRef, current.join(","));

  return (
    <nav aria-label={t("groupsLabel")} className="-mx-4 border-b md:mx-0">
      <ul
        ref={listRef}
        className="relative -mb-px flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] motion-safe:scroll-smooth md:px-0"
      >
        <GroupChip
          href={hrefFor(null)}
          isCurrent={isWhole}
          onPick={() => onPick(null)}
        >
          {t("allGroups")}
        </GroupChip>
        {groups.map(({ label, value }) => (
          <GroupChip
            key={value}
            href={hrefFor(value)}
            isCurrent={current.includes(value)}
            onPick={() => onPick(value)}
          >
            {label}
          </GroupChip>
        ))}
      </ul>
    </nav>
  );
}
