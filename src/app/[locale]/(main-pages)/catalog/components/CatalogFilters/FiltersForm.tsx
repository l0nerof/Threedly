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
import { Button } from "@/src/shared/components/Button";
import { SheetClose, SheetTitle } from "@/src/shared/components/Sheet";
import { XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useId, useState } from "react";
import { CategoryPills } from "./CategoryPills";
import { FilterPill } from "./FilterPill";

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="bg-surface-muted/50 flex flex-col gap-3 rounded-2xl border p-4"
    >
      <h3
        id={titleId}
        className="text-lg leading-tight font-extrabold tracking-tight"
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

type FiltersFormProps = {
  groups: CatalogGroup[];
  applied: CatalogFilterValues;
  search?: string;
  /** How many models the applied filters leave. */
  appliedCount?: number;
  onApply: (filters: CatalogFilterValues) => void;
};

/** The drawer's contents. What is picked here waits for the red button. */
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
    <>
      <div className="flex items-center justify-between py-2 pr-2 pl-5.5">
        <SheetTitle className="text-xl">{t("filtersPanel.title")}</SheetTitle>
        <SheetClose asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("filtersPanel.close")}
          >
            <XIcon aria-hidden className="size-5" />
          </Button>
        </SheetClose>
      </div>

      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-3 pb-3">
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
      </div>

      <div className="flex gap-2 border-t p-3">
        <Button
          variant="ghost"
          disabled={isEmpty}
          onClick={() => setDraft(NO_CATALOG_FILTERS)}
        >
          {t("filtersPanel.clear")}
        </Button>
        <Button
          onClick={() => onApply(draft)}
          aria-live="polite"
          aria-atomic="true"
          className="flex-1"
        >
          {isError || count === undefined
            ? t("filtersPanel.show")
            : t("filtersPanel.showCount", {
                count,
                form: pluralForm(count, locale),
              })}
        </Button>
      </div>
    </>
  );
}
