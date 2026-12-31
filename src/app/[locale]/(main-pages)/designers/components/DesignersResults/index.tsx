import DesignerCard from "@/src/business/components/DesignerCard";
import { ListResults } from "@/src/business/components/ListPage/ListResults";
import {
  DESIGNERS_EAGER_CARDS,
  DESIGNERS_GRID_CLASS,
  DESIGNERS_PAGE_SIZE,
} from "@/src/business/constants/designersConfig";
import type { useDesigners } from "@/src/business/hooks/useDesigners";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";
import type { Ref } from "react";
import DesignersResultsSkeleton from "../DesignersResultsSkeleton";

type DesignersResultsProps = {
  ref: Ref<HTMLElement>;
  result: ReturnType<typeof useDesigners>;
  search?: string;
  hasFilters: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetAll: () => void;
};

function DesignersResults({
  result: { data, isError, isPlaceholderData },
  search,
  ...props
}: DesignersResultsProps) {
  const t = useTranslations("Designers.results");
  const locale = useLocale();

  return (
    <ListResults
      {...props}
      search={search}
      label={t("ariaLabel")}
      data={data && { ...data, items: data.designers }}
      pageSize={DESIGNERS_PAGE_SIZE}
      isError={isError}
      isStale={isPlaceholderData}
      gridClassName={DESIGNERS_GRID_CLASS}
      renderItem={(designer, index) => (
        <DesignerCard
          designer={designer}
          showPlan
          titleHeadingLevel={2}
          imageLoading={index < DESIGNERS_EAGER_CARDS ? "eager" : "lazy"}
        />
      )}
      skeleton={<DesignersResultsSkeleton />}
      texts={{
        empty: (reason) => t(`empty.${reason}`, { search: search ?? "" }),
        errorTitle: t("errorTitle"),
        pageOf: (range) =>
          t("pageOf", { ...range, form: pluralForm(range.total, locale) }),
      }}
    />
  );
}

export default DesignersResults;
