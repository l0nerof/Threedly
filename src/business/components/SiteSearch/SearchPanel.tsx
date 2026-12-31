import { searchOptions } from "@/src/business/queries/search";
import { useRouter } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { DialogClose } from "@/src/shared/components/Dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/InputGroup";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { useDebounce } from "@/src/shared/hooks/use-debounce";
import { SEARCH_MIN_CHARS } from "@/src/shared/hooks/use-url-filters";
import { cn } from "@/src/shared/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { SearchPreview } from "./SearchPreview";
import { SearchResults } from "./SearchResults";

const DEBOUNCE_MS = 200;
const SKELETON_ROWS = 6;

type SearchPanelProps = {
  /** Another page opens. */
  onLeave: () => void;
};

/**
 * The field and what it finds. The focus never leaves the field: the arrows
 * walk through the results, Enter opens the chosen one or, without one, all of
 * them in the catalog.
 */
export function SearchPanel({ onLeave }: SearchPanelProps) {
  const t = useTranslations("Search");
  const listT = useTranslations("List");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [value, setValue] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const typed = value.trim();
  const text = typed.length >= SEARCH_MIN_CHARS ? typed : "";
  const { data, isError, isPlaceholderData, refetch } = useQuery(
    searchOptions(useDebounce(text, DEBOUNCE_MS)),
  );
  const isNothingFound =
    data?.text && data.modelsCount + data.designers.length === 0;

  const change = (nextValue: string) => {
    setValue(nextValue);
    setActiveId(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    // The results are still those of the text before.
    if (data?.text !== text) return;

    const options = listRef.current?.querySelectorAll("[role='option']") ?? [];
    // One step past either end is the field itself.
    const places = [null, ...options];
    const place = places.findIndex((option) => option?.id === activeId);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = places.at((Math.max(place, 0) + step) % places.length);

    next?.scrollIntoView({ block: "nearest" });
    setActiveId(next?.id ?? null);
  };

  const open = () => {
    const active = activeId && document.getElementById(activeId);

    if (active) {
      active.click();
    } else if (text) {
      router.push(`/catalog?q=${encodeURIComponent(text)}`);
      onLeave();
    }
  };

  return (
    <>
      <form
        role="search"
        className="flex items-center gap-1.5 border-b p-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          open();
        }}
      >
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={inputRef}
            role="combobox"
            aria-label={t("title")}
            aria-expanded={Boolean(data)}
            aria-controls={data && listId}
            aria-activedescendant={activeId ?? undefined}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            placeholder={t("placeholder")}
            value={value}
            onChange={(event) => change(event.target.value)}
            onKeyDown={handleKeyDown}
            className="h-full pl-2.5 md:text-base"
          />
          {value && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={listT("clearSearch")}
              onClick={() => {
                change("");
                inputRef.current?.focus();
              }}
              className="text-muted-foreground"
            >
              <XIcon aria-hidden />
            </Button>
          )}
        </InputGroup>
        <DialogClose asChild>
          <Button variant="ghost" type="button" className="px-3">
            {t("close")}
          </Button>
        </DialogClose>
      </form>

      <p role="status" className="sr-only">
        {data?.text &&
          !isPlaceholderData &&
          t("found", { count: data.modelsCount })}
      </p>

      {isNothingFound && (
        <div className="border-b px-4 py-3">
          <p className="font-medium wrap-anywhere">
            {t("nothing.title", { text: data.text })}
          </p>
          <p className="text-muted-foreground text-sm">
            {t("nothing.description")}
          </p>
        </div>
      )}

      {data ? (
        <div className="grid min-h-0 lg:grid-cols-2">
          <SearchResults
            ref={listRef}
            id={listId}
            answer={data}
            activeId={activeId}
            onPoint={setActiveId}
            onLeave={onLeave}
            className={cn(
              "min-h-0 overflow-y-auto overscroll-contain p-2 transition-opacity duration-200",
              isPlaceholderData && "opacity-60",
            )}
          />
          <SearchPreview
            answer={data}
            chosenId={activeId && activeId.slice(listId.length + 1)}
            className="hidden border-l lg:flex"
          />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 px-5 py-10 text-center"
        >
          <p className="font-medium">{t("error")}</p>
          <p className="text-muted-foreground text-sm">
            {listT("error.description")}
          </p>
          <Button
            onClick={() => {
              void refetch();
              inputRef.current?.focus();
            }}
          >
            {listT("error.retry")}
          </Button>
        </div>
      ) : (
        <div aria-hidden className="flex flex-col gap-2 p-3">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-lg" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
