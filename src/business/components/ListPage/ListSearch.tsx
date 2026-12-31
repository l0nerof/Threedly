import { Button } from "@/src/shared/components/Button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/InputGroup";
import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

type ListSearchProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  /** The list already follows the field: Enter only leads to it. */
  onSubmit: () => void;
};

export function ListSearch({
  label,
  placeholder,
  value,
  onChange,
  onClear,
  onSubmit,
}: ListSearchProps) {
  const t = useTranslations("List");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      role="search"
      className="min-w-0 flex-1"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <InputGroup className="bg-surface h-11">
        <InputGroupAddon className="pl-3.5">
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="h-full pl-2.5 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={t("clearSearch")}
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            className="text-muted-foreground"
          >
            <XIcon aria-hidden />
          </Button>
        )}
      </InputGroup>
    </form>
  );
}
