import { ClayBall } from "@/src/business/components/Header/ClayBall";
import { FilterPill } from "@/src/business/components/ListPage/FilterPill";
import {
  FilterSection,
  FiltersPanel,
} from "@/src/business/components/ListPage/FiltersDrawer";
import { NO_DESIGNERS_FILTERS } from "@/src/business/constants/designersConfig";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { useDesignersCount } from "@/src/business/hooks/useDesignersCount";
import type { CatalogGroup } from "@/src/business/types/category";
import {
  type DesignersFilterValues,
  designerLevelValues,
} from "@/src/business/types/designer";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { toggleValue } from "@/src/shared/utils/toggleValue";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

type FiltersFormProps = {
  groups: CatalogGroup[];
  applied: DesignersFilterValues;
  search?: string;
  /** How many designers the applied filters leave. */
  appliedCount?: number;
  onApply: (filters: DesignersFilterValues) => void;
};

export function FiltersForm({
  groups,
  applied,
  search,
  appliedCount,
  onApply,
}: FiltersFormProps) {
  const t = useTranslations("Designers.filters");
  const locale = useLocale();
  const [draft, setDraft] = useState(applied);
  const { data: count = appliedCount, isError } = useDesignersCount({
    search,
    ...draft,
  });

  return (
    <FiltersPanel
      isEmpty={draft.groups.length + draft.levels.length === 0}
      applyLabel={
        isError || count === undefined
          ? t("show")
          : t("showCount", { count, form: pluralForm(count, locale) })
      }
      onClear={() => setDraft(NO_DESIGNERS_FILTERS)}
      onApply={() => onApply(draft)}
    >
      {groups.length > 0 && (
        <FilterSection title={t("groups")}>
          <div className="flex flex-wrap gap-2">
            {groups.map(({ index, label, value }) => (
              <FilterPill
                key={value}
                checked={draft.groups.includes(value)}
                onCheckedChange={() =>
                  setDraft({
                    ...draft,
                    groups: toggleValue(draft.groups, value),
                  })
                }
              >
                <ClayBall index={index} />
                {label}
              </FilterPill>
            ))}
          </div>
        </FilterSection>
      )}

      <FilterSection title={t("level")}>
        <div className="flex flex-wrap gap-2">
          {designerLevelValues.map((level) => (
            <FilterPill
              key={level}
              checked={draft.levels.includes(level)}
              onCheckedChange={() =>
                setDraft({
                  ...draft,
                  levels: toggleValue(draft.levels, level),
                })
              }
            >
              {PLAN_LABELS[level]}
            </FilterPill>
          ))}
        </div>
      </FilterSection>
    </FiltersPanel>
  );
}
