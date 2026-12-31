import { FilterPill } from "@/src/business/components/ListPage/FilterPill";
import { catalogPlanKeys } from "@/src/business/constants/catalogConfig";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { useDownloadsMonth } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { includedPlans } from "@/src/business/utils/plans";
import { useIsHydrated } from "@/src/shared/hooks/use-is-hydrated";
import { LockOpenIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type MyPlanFilterProps = {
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
    <FilterPill
      checked={isOn}
      onCheckedChange={() => onChange(isOn ? [] : mine)}
      className={className}
    >
      <LockOpenIcon aria-hidden />
      {t("mine", { plan: PLAN_LABELS[month.plan] })}
    </FilterPill>
  );
}
