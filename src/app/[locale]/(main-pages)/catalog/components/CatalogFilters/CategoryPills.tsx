import { ClayBall } from "@/src/business/components/Header/ClayBall";
import { FilterPill } from "@/src/business/components/ListPage/FilterPill";
import { CATALOG_CATEGORY_SEARCH_MIN_COUNT } from "@/src/business/constants/catalogConfig";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import type { CatalogGroup } from "@/src/business/types/category";
import {
  flattenCategoryGroups,
  toggleCatalogFilter,
} from "@/src/business/utils/catalogFilters";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/InputGroup";
import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type CategoryPillsProps = {
  groups: CatalogGroup[];
  draft: CatalogFilterValues;
  onChange: (draft: CatalogFilterValues) => void;
};

/** Each group whole, and its categories one by one. */
export function CategoryPills({ groups, draft, onChange }: CategoryPillsProps) {
  const t = useTranslations("Catalog.filters.category");
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase();
  const matches = (label: string) => label.toLocaleLowerCase().includes(query);

  // A group that matches comes whole, any other with its matching categories.
  const foundGroups = groups
    .map((group) =>
      matches(group.label)
        ? group
        : {
            ...group,
            categories: group.categories.filter(({ label }) => matches(label)),
          },
    )
    .filter((group) => matches(group.label) || group.categories.length > 0);

  return (
    <>
      {flattenCategoryGroups(groups).length >=
        CATALOG_CATEGORY_SEARCH_MIN_COUNT && (
        <InputGroup className="rounded-full">
          <InputGroupAddon className="pl-4">
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            autoComplete="off"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="pl-2"
          />
        </InputGroup>
      )}

      {foundGroups.length > 0 ? (
        <div className="flex flex-col gap-3">
          {foundGroups.map((group) => (
            <div
              key={group.value}
              role="group"
              aria-label={group.label}
              className="flex flex-wrap gap-2 not-first:border-t not-first:pt-3"
            >
              <FilterPill
                checked={draft.groups.includes(group.value)}
                onCheckedChange={() =>
                  onChange(toggleCatalogFilter(draft, "groups", group.value))
                }
                className="font-extrabold"
              >
                <ClayBall index={group.index} />
                {group.label}
              </FilterPill>
              {group.categories.map((category) => (
                <FilterPill
                  key={category.value}
                  checked={draft.categories.includes(category.value)}
                  onCheckedChange={() =>
                    onChange(
                      toggleCatalogFilter(draft, "categories", category.value),
                    )
                  }
                  className="font-medium"
                >
                  {category.label}
                </FilterPill>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">{t("emptySearch")}</p>
      )}
    </>
  );
}
