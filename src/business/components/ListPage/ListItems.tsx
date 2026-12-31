import ModelsPagination from "@/src/business/components/ModelsPagination";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ListItemsProps<TItem> = {
  items: TItem[];
  page: number;
  totalCount: number;
  pageSize: number;
  /** Whether these are still the last page's items, while the next one loads. */
  isStale: boolean;
  gridClassName: string;
  renderItem: (item: TItem, index: number) => ReactNode;
  pageOf: (range: { from: number; to: number; total: number }) => string;
  onPageChange: (page: number) => void;
};

/** One page of a list, and the way to the others. */
export function ListItems<TItem extends { id: string }>({
  items,
  page,
  totalCount,
  pageSize,
  isStale,
  gridClassName,
  renderItem,
  pageOf,
  onPageChange,
}: ListItemsProps<TItem>) {
  const t = useTranslations("List");

  return (
    <div
      className={cn(
        "flex flex-col gap-8",
        // Safari measures the page between the old cards and the new ones. If the
        // list could shrink then, paging would throw the reader to the page's top.
        // 18rem: the room for the header, the space under the list and the footer.
        totalCount > pageSize && "min-h-[calc(100vh-14.5rem)]",
      )}
    >
      <div
        className={cn(
          gridClassName,
          "transition-opacity duration-200",
          isStale && "opacity-60",
        )}
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 fill-mode-backwards min-w-0 duration-400 ease-out"
            style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      <ModelsPagination
        currentPage={page}
        totalPages={Math.ceil(totalCount / pageSize)}
        pageOfLabel={pageOf({
          from: (page - 1) * pageSize + 1,
          to: (page - 1) * pageSize + items.length,
          total: totalCount,
        })}
        previousPageLabel={t("previousPage")}
        nextPageLabel={t("nextPage")}
        onPageChange={onPageChange}
      />
    </div>
  );
}
