import { ListResults } from "@/src/business/components/ListPage/ListResults";
import ModelCard from "@/src/business/components/ModelCard";
import {
  CATALOG_EAGER_COVERS,
  CATALOG_GRID_CLASS,
  CATALOG_IMAGE_SIZES,
  CATALOG_PAGE_SIZE,
} from "@/src/business/constants/catalogConfig";
import type { useCatalogModels } from "@/src/business/hooks/useCatalogModels";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";
import type { Ref } from "react";
import CatalogResultsSkeleton from "../CatalogResultsSkeleton";

type CatalogResultsProps = {
  ref: Ref<HTMLElement>;
  result: ReturnType<typeof useCatalogModels>;
  search?: string;
  hasFilters: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetAll: () => void;
};

function CatalogResults({
  result: { data, isError, isPlaceholderData },
  search,
  ...props
}: CatalogResultsProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale();

  return (
    <ListResults
      {...props}
      search={search}
      label={t("ariaLabel")}
      data={data && { ...data, items: data.models }}
      pageSize={CATALOG_PAGE_SIZE}
      isError={isError}
      isStale={isPlaceholderData}
      gridClassName={CATALOG_GRID_CLASS}
      renderItem={(model, index) => (
        <ModelCard
          model={model}
          titleHeadingLevel={2}
          imageLoading={index < CATALOG_EAGER_COVERS ? "eager" : "lazy"}
          imageSizes={CATALOG_IMAGE_SIZES}
        />
      )}
      skeleton={<CatalogResultsSkeleton />}
      texts={{
        empty: (reason) => t(`empty.${reason}`, { search: search ?? "" }),
        errorTitle: t("errorTitle"),
        pageOf: (range) =>
          t("pageOf", { ...range, form: pluralForm(range.total, locale) }),
      }}
    />
  );
}

export default CatalogResults;
