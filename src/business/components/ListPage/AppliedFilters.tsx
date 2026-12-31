import { Button } from "@/src/shared/components/Button";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type AppliedFilter<TFilters> = {
  key: string;
  label: string;
  /** What stays on when this one is dropped. */
  without: TFilters;
};

type AppliedFiltersProps<TFilters> = {
  applied: AppliedFilter<TFilters>[];
  /** What stays on when all of these are dropped. */
  withoutAll: TFilters;
  onChange: (filters: TFilters) => void;
};

/** The filters that are on. One whole group is not here: its chip shows it. */
export function AppliedFilters<TFilters>({
  applied,
  withoutAll,
  onChange,
}: AppliedFiltersProps<TFilters>) {
  const t = useTranslations("List");

  if (applied.length === 0) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label={t("activeFiltersLabel")}
      className="flex flex-wrap items-center gap-2"
    >
      {applied.map(({ key, label, without }) => (
        <Button
          key={key}
          variant="outline"
          size="sm"
          aria-label={t("removeFilter", { name: label })}
          onClick={() => onChange(without)}
          className="gap-1.5"
        >
          {label}
          <XIcon aria-hidden className="text-muted-foreground" />
        </Button>
      ))}
      <Button variant="ghost" size="sm" onClick={() => onChange(withoutAll)}>
        {t("resetFilters")}
      </Button>
    </div>
  );
}
