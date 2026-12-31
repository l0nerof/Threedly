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

type SortOption<TSort> = { value: TSort; label: string; description: string };

type SortDropdownProps<TSort> = {
  options: SortOption<TSort>[];
  selected: TSort;
  onChange: (value: TSort) => void;
};

export function SortDropdown<TSort extends string>({
  options,
  selected,
  onChange,
}: SortDropdownProps<TSort>) {
  const t = useTranslations("List");
  const selectedLabel = options.find(({ value }) => value === selected)?.label;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          aria-label={`${t("sortLabel")}: ${selectedLabel}`}
          className="group/sort min-w-0 flex-1 justify-between max-md:has-[>svg]:px-4 md:flex-none"
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronDownIcon
            aria-hidden
            className="text-muted-foreground size-5 transition-transform duration-200 group-data-[state=open]/sort:rotate-180 motion-reduce:transition-none"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <DropdownMenuRadioGroup
          value={selected}
          onValueChange={(value) => onChange(value as TSort)}
        >
          {options.map(({ value, label, description }) => (
            <DropdownMenuRadioItem key={value} value={value} className="py-2.5">
              <div className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">{label}</span>
                <span className="text-muted-foreground">{description}</span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
