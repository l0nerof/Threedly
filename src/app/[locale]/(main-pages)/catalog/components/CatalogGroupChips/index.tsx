import { CLAY_TONES } from "@/src/business/constants/clay";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

const FOUR_CLAYS =
  "bg-[conic-gradient(from_20deg,var(--chart-1)_0_25%,var(--chart-2)_0_50%,var(--chart-4)_0_75%,var(--chart-3)_0)]";

type GroupChipProps = {
  children: ReactNode;
  href: string;
  isCurrent: boolean;
  /** The ball's clay. */
  ball: string;
  /** The whole chip's look while it is the current one. */
  currentClassName: string;
};

function GroupChip({
  children,
  href,
  isCurrent,
  ball,
  currentClassName,
}: GroupChipProps) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        scroll={false}
        aria-current={isCurrent ? "true" : undefined}
        className={cn(
          "bg-surface inset-shadow-puff hover:border-foreground/25 focus-visible:ring-ring/50 ease-spring flex h-12 items-center gap-2 rounded-full border pr-4.5 pl-2 font-semibold whitespace-nowrap shadow-xs transition-[scale,box-shadow,background-color,border-color,color] duration-300 outline-none hover:shadow-md focus-visible:ring-[3px] active:duration-100 active:ease-out motion-safe:active:scale-96",
          isCurrent && [
            "border-foreground hover:border-foreground inset-shadow-pressed ring-foreground shadow-none ring-1 hover:shadow-none",
            currentClassName,
          ],
        )}
      >
        <span
          aria-hidden
          className={cn(
            "rounded-blob inset-shadow-puff size-8 shrink-0",
            ball,
            isCurrent &&
              "ring-surface-elevated/75 ease-spring motion-safe:animate-in motion-safe:zoom-in-50 ring-2 duration-500",
          )}
        />
        {children}
      </Link>
    </li>
  );
}

type CatalogGroupChipsProps = {
  groups: CatalogGroup[];
  filters: CatalogFilterValues;
};

/** The category groups as links that keep the search and the other filters. */
function CatalogGroupChips({ groups, filters }: CatalogGroupChipsProps) {
  const t = useTranslations("Catalog");
  const searchParams = useSearchParams();
  const listRef = useRef<HTMLUListElement>(null);
  const isWhole = filters.groups.length + filters.categories.length === 0;
  const current = groups
    .filter(
      (group) =>
        filters.groups.includes(group.value) ||
        group.categories.some(({ value }) =>
          filters.categories.includes(value),
        ),
    )
    .map((group) => group.value);
  const currentKey = current.join(",");

  // On a phone the row scrolls sideways, and the current chip may be off it.
  // Not scrollIntoView: it would move the page too, which Back has to restore.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && chip) {
      list.scrollLeft =
        chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2;
    }
  }, [currentKey]);

  const hrefFor = (group: string | null) => {
    const params = new URLSearchParams(searchParams);
    params.delete("page");
    params.delete("category");
    params.delete("group");
    if (group) params.set("group", group);
    const query = params.toString();

    return query ? `/catalog?${query}` : "/catalog";
  };

  return (
    <nav aria-label={t("groupsLabel")} className="-mx-4 md:mx-0">
      <ul
        ref={listRef}
        className="relative -my-1.5 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] motion-safe:scroll-smooth md:flex-wrap md:overflow-visible md:px-0"
      >
        <GroupChip
          href={hrefFor(null)}
          isCurrent={isWhole}
          ball={FOUR_CLAYS}
          currentClassName="bg-foreground text-background"
        >
          {t("allGroups")}
        </GroupChip>
        {groups.map((group) => {
          const tone = CLAY_TONES[group.index % CLAY_TONES.length];

          return (
            <GroupChip
              key={group.value}
              href={hrefFor(group.value)}
              isCurrent={current.includes(group.value)}
              ball={tone}
              currentClassName={tone}
            >
              {group.label}
            </GroupChip>
          );
        })}
      </ul>
    </nav>
  );
}

export default CatalogGroupChips;
