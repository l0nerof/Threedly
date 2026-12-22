import { catalogSortValues } from "@/src/business/constants/catalogConfig";
import { type CatalogSortValue } from "@/src/business/types/catalog";
import { Button } from "@/src/shared/components/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/DropdownMenu";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type CatalogSortDropdownProps = {
  selectedSort: CatalogSortValue;
  onSortChange: (value: CatalogSortValue) => void;
};

function CatalogSortDropdown({
  selectedSort,
  onSortChange,
}: CatalogSortDropdownProps) {
  const t = useTranslations("Catalog");
  const selectedSortLabel = t(`sortOptions.${selectedSort}.label`);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          aria-label={`${t("sortLabel")}: ${selectedSortLabel}`}
          className="group/sort min-w-0 flex-1 justify-between max-md:has-[>svg]:px-4 md:flex-none"
        >
          <span className="truncate">{selectedSortLabel}</span>
          <ChevronDownIcon
            aria-hidden
            className="text-muted-foreground size-5 transition-transform duration-200 group-data-[state=open]/sort:rotate-180 motion-reduce:transition-none"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <DropdownMenuRadioGroup
          value={selectedSort}
          onValueChange={(value) => onSortChange(value as CatalogSortValue)}
        >
          {catalogSortValues.map((sortValue) => (
            <DropdownMenuRadioItem
              key={sortValue}
              value={sortValue}
              className="py-2.5"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">
                  {t(`sortOptions.${sortValue}.label`)}
                </span>
                <span className="text-muted-foreground">
                  {t(`sortOptions.${sortValue}.description`)}
                </span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CatalogSortDropdown;
