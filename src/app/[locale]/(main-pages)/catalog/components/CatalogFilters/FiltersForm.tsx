import { FilterPill } from "@/src/business/components/ListPage/FilterPill";
import {
  FilterSection,
  FiltersPanel,
} from "@/src/business/components/ListPage/FiltersDrawer";
import {
  NO_CATALOG_FILTERS,
  catalogFormatValues,
  catalogPlanKeys,
} from "@/src/business/constants/catalogConfig";
import { useCatalogModelsCount } from "@/src/business/hooks/useCatalogModelsCount";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import { toggleCatalogFilter } from "@/src/business/utils/catalogFilters";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { CategoryPills } from "./CategoryPills";
import { MyPlanFilter } from "./MyPlanFilter";

type FiltersFormProps = {
  groups: CatalogGroup[];
  applied: CatalogFilterValues;
  search?: string;
  /** How many models the applied filters leave. */
  appliedCount?: number;
  onApply: (filters: CatalogFilterValues) => void;
};

export function FiltersForm({
  groups,
  applied,
  search,
  appliedCount,
  onApply,
}: FiltersFormProps) {
  const t = useTranslations("Catalog");
  const locale = useLocale();
  const [draft, setDraft] = useState(applied);
  const { data: count = appliedCount, isError } = useCatalogModelsCount({
    search,
    ...draft,
  });
  const isEmpty = Object.values(draft).every((values) => values.length === 0);

  return (
    <FiltersPanel
      isEmpty={isEmpty}
      applyLabel={
        isError || count === undefined
          ? t("filtersPanel.show")
          : t("filtersPanel.showCount", {
              count,
              form: pluralForm(count, locale),
            })
      }
      onClear={() => setDraft(NO_CATALOG_FILTERS)}
      onApply={() => onApply(draft)}
    >
      <FilterSection title={t("filters.format.title")}>
        <div className="flex flex-wrap gap-2">
          {catalogFormatValues.map((format) => (
            <FilterPill
              key={format}
              checked={draft.formats.includes(format)}
              onCheckedChange={() =>
                setDraft(toggleCatalogFilter(draft, "formats", format))
              }
            >
              {t(`filters.format.options.${format}`)}
            </FilterPill>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t("filters.plan.title")}>
        <MyPlanFilter
          plans={draft.plans}
          onChange={(plans) => setDraft({ ...draft, plans })}
          className="self-start"
        />
        <div className="flex flex-wrap gap-2">
          {catalogPlanKeys.map((plan) => (
            <FilterPill
              key={plan}
              checked={draft.plans.includes(plan)}
              onCheckedChange={() =>
                setDraft(toggleCatalogFilter(draft, "plans", plan))
              }
            >
              {t(`filters.plan.options.${plan}`)}
            </FilterPill>
          ))}
        </div>
      </FilterSection>

      {groups.length > 0 && (
        <FilterSection title={t("filters.category.title")}>
          <CategoryPills groups={groups} draft={draft} onChange={setDraft} />
        </FilterSection>
      )}
    </FiltersPanel>
  );
}
