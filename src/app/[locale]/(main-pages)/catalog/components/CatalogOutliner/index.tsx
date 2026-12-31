import PlanBadge from "@/src/business/components/PlanBadge";
import {
  CATALOG_OPEN_BRANCHES_MAX,
  NO_CATALOG_FILTERS,
  catalogFormatValues,
  catalogPlanKeys,
} from "@/src/business/constants/catalogConfig";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import {
  flattenCategoryGroups,
  pickedCategories,
  tickCategory,
  tickGroup,
  toggleCatalogFilter,
} from "@/src/business/utils/catalogFilters";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { type ReactNode, useId, useOptimistic, useTransition } from "react";
import { MyPlanFilter } from "../CatalogFilters/MyPlanFilter";
import { Branch } from "./Branch";
import { TickRow } from "./TickRow";

type SectionProps = {
  title: string;
  /** Beside the title. */
  action?: ReactNode;
  children: ReactNode;
};

function Section({ title, action, children }: SectionProps) {
  const titleId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="py-4 pr-4 pl-4 sm:pl-6 lg:pl-9"
    >
      <div className="mb-1 flex h-8 items-center justify-between">
        <h2 id={titleId} className="text-sm leading-none tracking-normal">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </div>
  );
}

type CatalogOutlinerProps = {
  groups: CatalogGroup[];
  filters: CatalogFilterValues;
  onChange: (filters: CatalogFilterValues) => void;
  className?: string;
};

/**
 * The categories as the tree of a 3D scene, and the other filters under it.
 * There is no button to apply them: each works as soon as it is ticked.
 */
function CatalogOutliner({
  groups,
  filters,
  onChange,
  className,
}: CatalogOutlinerProps) {
  const t = useTranslations("Catalog.filters");
  const listT = useTranslations("List.filters");
  // The address changes a moment after the press, the ticks do at once.
  const [shown, show] = useOptimistic(filters);
  const [, startTransition] = useTransition();
  const change = (next: CatalogFilterValues) =>
    startTransition(() => {
      show(next);
      onChange(next);
    });

  const picked = pickedCategories(groups, shown);
  const isEmpty = Object.values(shown).every((values) => values.length === 0);
  const isShort =
    flattenCategoryGroups(groups).length <= CATALOG_OPEN_BRANCHES_MAX;

  return (
    <aside
      aria-label={listT("title")}
      className={cn(
        "bg-surface divide-y overflow-y-auto overscroll-contain border-r",
        className,
      )}
    >
      {groups.length > 0 && (
        <Section
          title={t("category.title")}
          action={
            !isEmpty && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => change(NO_CATALOG_FILTERS)}
                className="text-muted-foreground -mr-2 px-2"
              >
                {listT("clear")}
              </Button>
            )
          }
        >
          {groups.map((group) => {
            const ticked = group.categories.filter(({ value }) =>
              picked.includes(value),
            ).length;

            return (
              <Branch
                key={group.value}
                name={group.label}
                count={group.categories.reduce(
                  (sum, { modelsCount = 0 }) => sum + modelsCount,
                  0,
                )}
                checked={
                  ticked === group.categories.length ||
                  (ticked > 0 && "indeterminate")
                }
                onCheckedChange={() =>
                  change(tickGroup(shown, groups, group.value))
                }
                isOpenAtFirst={isShort || ticked > 0}
              >
                {group.categories.map(({ label, modelsCount, value }) => (
                  <TickRow
                    key={value}
                    count={modelsCount}
                    checked={picked.includes(value)}
                    onCheckedChange={() =>
                      change(tickCategory(shown, groups, value))
                    }
                  >
                    {label}
                  </TickRow>
                ))}
              </Branch>
            );
          })}
        </Section>
      )}

      <Section title={t("format.title")}>
        {catalogFormatValues.map((format) => (
          <TickRow
            key={format}
            checked={shown.formats.includes(format)}
            onCheckedChange={() =>
              change(toggleCatalogFilter(shown, "formats", format))
            }
          >
            {t(`format.options.${format}`)}
          </TickRow>
        ))}
      </Section>

      <Section title={t("plan.title")}>
        <MyPlanFilter
          as={TickRow}
          plans={shown.plans}
          onChange={(plans) => change({ ...shown, plans })}
        />
        {catalogPlanKeys.map((plan) => (
          <TickRow
            key={plan}
            checked={shown.plans.includes(plan)}
            onCheckedChange={() =>
              change(toggleCatalogFilter(shown, "plans", plan))
            }
          >
            <PlanBadge plan={plan} />
          </TickRow>
        ))}
      </Section>
    </aside>
  );
}

export default CatalogOutliner;
