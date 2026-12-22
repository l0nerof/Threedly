import {
  NothingFoundArt,
  UnexpectedArt,
} from "@/src/business/components/ClayArt";
import ModelCard from "@/src/business/components/ModelCard";
import ModelsPagination from "@/src/business/components/ModelsPagination";
import {
  CATALOG_GRID_CLASS,
  CATALOG_PAGE_SIZE,
} from "@/src/business/constants/catalogConfig";
import type { useCatalogModels } from "@/src/business/hooks/useCatalogModels";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import type { Ref } from "react";
import CatalogResultsMessage from "../CatalogResultsMessage";
import CatalogResultsSkeleton from "../CatalogResultsSkeleton";

const CARD_IMAGE_SIZES =
  "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 320px";
/** The first row at its widest: these covers do not wait to be scrolled to. */
const EAGER_CARDS_COUNT = 4;

type CatalogResultsProps = {
  ref: Ref<HTMLElement>;
  result: ReturnType<typeof useCatalogModels>;
  search?: string;
  hasFilters: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetAll: () => void;
};

/** The models, or what stands in their place. The section takes the focus. */
function CatalogResults({
  ref,
  result,
  search,
  hasFilters,
  onPageChange,
  onRetry,
  onResetAll,
}: CatalogResultsProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale();
  const { data, isError, isPlaceholderData } = result;
  const hasPages = !!data && data.totalCount > CATALOG_PAGE_SIZE;

  const renderEmpty = () => {
    const reason = search
      ? hasFilters
        ? "searchAndFilters"
        : "search"
      : hasFilters
        ? "filters"
        : "catalog";

    return (
      <CatalogResultsMessage
        art={<NothingFoundArt />}
        title={t("empty.title")}
        description={t(`empty.${reason}`, { search: search ?? "" })}
      >
        {reason !== "catalog" && (
          <Button size="lg" onClick={onResetAll}>
            {t("empty.reset")}
          </Button>
        )}
      </CatalogResultsMessage>
    );
  };

  const renderModels = ({
    models,
    page,
    totalCount,
  }: NonNullable<typeof data>) => (
    <>
      <div
        className={cn(
          CATALOG_GRID_CLASS,
          "transition-opacity duration-200",
          isPlaceholderData && "opacity-60",
        )}
      >
        {models.map((model, index) => (
          <ModelCard
            key={model.id}
            model={model}
            titleHeadingLevel={2}
            imageLoading={index < EAGER_CARDS_COUNT ? "eager" : "lazy"}
            imageSizes={CARD_IMAGE_SIZES}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 fill-mode-backwards duration-400 ease-out"
            style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
          />
        ))}
      </div>

      <ModelsPagination
        currentPage={page}
        totalPages={Math.ceil(totalCount / CATALOG_PAGE_SIZE)}
        pageOfLabel={t("pageOf", {
          from: (page - 1) * CATALOG_PAGE_SIZE + 1,
          to: (page - 1) * CATALOG_PAGE_SIZE + models.length,
          total: totalCount,
          form: pluralForm(totalCount, locale),
        })}
        previousPageLabel={t("previousPage")}
        nextPageLabel={t("nextPage")}
        onPageChange={onPageChange}
      />
    </>
  );

  return (
    <section
      ref={ref}
      aria-label={t("ariaLabel")}
      aria-busy={!data ? !isError : isPlaceholderData}
      tabIndex={-1}
      className={cn(
        "flex flex-col gap-8 outline-none",
        // Safari measures the page between the old cards and the new ones. If the
        // list could shrink then, paging would throw the reader to the page's top.
        // 18rem: the room for the header, the space under the list and the footer.
        hasPages && "min-h-[calc(100vh-18rem)]",
      )}
    >
      {data ? (
        data.models.length > 0 ? (
          renderModels(data)
        ) : (
          renderEmpty()
        )
      ) : isError ? (
        <CatalogResultsMessage
          role="alert"
          art={<UnexpectedArt />}
          title={t("error.title")}
          description={t("error.description")}
        >
          <Button size="lg" onClick={onRetry}>
            {t("error.retry")}
          </Button>
        </CatalogResultsMessage>
      ) : (
        <CatalogResultsSkeleton />
      )}
    </section>
  );
}

export default CatalogResults;
