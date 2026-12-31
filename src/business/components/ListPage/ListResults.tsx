import {
  NothingFoundArt,
  UnexpectedArt,
} from "@/src/business/components/ClayArt";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import type { ReactNode, Ref } from "react";
import { ListItems } from "./ListItems";
import { ListMessage } from "./ListMessage";

/** Why the list is empty: "list" when there is nothing at all. */
type EmptyReason = "filters" | "list" | "search" | "searchAndFilters";

type ListResultsProps<TItem> = {
  ref: Ref<HTMLElement>;
  label: string;
  /** Nothing until the first answer. */
  data?: { items: TItem[]; page: number; totalCount: number };
  pageSize: number;
  isError: boolean;
  /** Whether these are still the last page's items, while the next one loads. */
  isStale: boolean;
  gridClassName: string;
  renderItem: (item: TItem, index: number) => ReactNode;
  skeleton: ReactNode;
  search?: string;
  hasFilters: boolean;
  /** The page's own words. */
  texts: {
    empty: (reason: EmptyReason) => string;
    errorTitle: string;
    pageOf: (range: { from: number; to: number; total: number }) => string;
  };
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetAll: () => void;
};

/** The list, or what stands in its place. The section takes the focus. */
export function ListResults<TItem extends { id: string }>({
  ref,
  label,
  data,
  pageSize,
  isError,
  isStale,
  gridClassName,
  renderItem,
  skeleton,
  search,
  hasFilters,
  texts,
  onPageChange,
  onRetry,
  onResetAll,
}: ListResultsProps<TItem>) {
  const t = useTranslations("List");

  const renderEmpty = () => {
    const reason = search
      ? hasFilters
        ? "searchAndFilters"
        : "search"
      : hasFilters
        ? "filters"
        : "list";

    return (
      <ListMessage
        art={<NothingFoundArt />}
        title={t("empty.title")}
        description={texts.empty(reason)}
      >
        {reason !== "list" && (
          <Button size="lg" onClick={onResetAll}>
            {t("empty.reset")}
          </Button>
        )}
      </ListMessage>
    );
  };

  return (
    <section
      ref={ref}
      aria-label={label}
      aria-busy={!data ? !isError : isStale}
      tabIndex={-1}
      className="outline-none"
    >
      {data ? (
        data.items.length > 0 ? (
          <ListItems
            {...data}
            pageSize={pageSize}
            isStale={isStale}
            gridClassName={gridClassName}
            renderItem={renderItem}
            pageOf={texts.pageOf}
            onPageChange={onPageChange}
          />
        ) : (
          renderEmpty()
        )
      ) : isError ? (
        <ListMessage
          role="alert"
          art={<UnexpectedArt />}
          title={texts.errorTitle}
          description={t("error.description")}
        >
          <Button size="lg" onClick={onRetry}>
            {t("error.retry")}
          </Button>
        </ListMessage>
      ) : (
        skeleton
      )}
    </section>
  );
}
