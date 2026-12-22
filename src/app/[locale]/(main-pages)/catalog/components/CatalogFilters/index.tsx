import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import { Badge } from "@/src/shared/components/Badge";
import { Button } from "@/src/shared/components/Button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/src/shared/components/Sheet";
import { cn } from "@/src/shared/utils/cn";
import { SlidersHorizontalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FiltersForm } from "./FiltersForm";

type CatalogFiltersProps = {
  groups: CatalogGroup[];
  filters: CatalogFilterValues;
  search?: string;
  /** How many models the filters leave now. */
  modelsCount?: number;
  onApply: (filters: CatalogFilterValues) => void;
};

/** The button that opens the filters, and the drawer with them. */
function CatalogFilters({
  groups,
  filters,
  search,
  modelsCount,
  onApply,
}: CatalogFiltersProps) {
  const t = useTranslations("Catalog");
  const [isOpen, setIsOpen] = useState(false);
  // One whole group is not counted: its chip on the page shows it.
  const filtersCount =
    filters.plans.length +
    filters.formats.length +
    filters.categories.length +
    (filters.groups.length > 1 ? filters.groups.length : 0);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="lg" className="max-md:has-[>svg]:px-4">
          {/* On a phone the count takes its place: the sort needs the room. */}
          <SlidersHorizontalIcon
            aria-hidden
            className={cn("size-5", filtersCount > 0 && "max-md:hidden")}
          />
          {t("filtersPanel.title")}
          {filtersCount > 0 && (
            <Badge className="h-6 min-w-6 px-1.5 font-extrabold">
              {filtersCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="corner"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-0 overflow-hidden sm:w-105"
      >
        <FiltersForm
          groups={groups}
          applied={filters}
          search={search}
          appliedCount={modelsCount}
          onApply={(nextFilters) => {
            onApply(nextFilters);
            setIsOpen(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}

export default CatalogFilters;
