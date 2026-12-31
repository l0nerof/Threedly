import { FilterPill } from "@/src/business/components/ListPage/FilterPill";
import { catalogPlanKeys } from "@/src/business/constants/catalogConfig";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { useDownloadsMonth } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { includedPlans } from "@/src/business/utils/plans";
import { useIsHydrated } from "@/src/shared/hooks/use-is-hydrated";
import { useTranslations } from "next-intl";
import type { ComponentType, ReactNode } from "react";

type MyPlanFilterProps = {
  /** What it looks like: a pill, or a row of the tree. */
  as?: ComponentType<{
    checked: boolean;
    children: ReactNode;
    className?: string;
    onCheckedChange: () => void;
  }>;
  /** The plans that the list is narrowed to. */
  plans: CatalogPlanKey[];
  onChange: (plans: CatalogPlanKey[]) => void;
  className?: string;
};

/**
 * Leaves in the list what the member can download. It is not there for guests,
 * nor on the plan that opens every model.
 */
export function MyPlanFilter({
  as: Tick = FilterPill,
  plans,
  onChange,
  className,
}: MyPlanFilterProps) {
  const t = useTranslations("Catalog.filters.plan");
  const isHydrated = useIsHydrated();
  const { data: month } = useDownloadsMonth();

  if (!isHydrated || !month) return null;

  const mine = includedPlans(month.plan);
  if (mine.length === catalogPlanKeys.length) return null;

  const isOn =
    plans.length === mine.length && mine.every((plan) => plans.includes(plan));

  return (
    <Tick
      checked={isOn}
      onCheckedChange={() => onChange(isOn ? [] : mine)}
      className={className}
    >
      {t("mine", { plan: PLAN_LABELS[month.plan] })}
    </Tick>
  );
}
