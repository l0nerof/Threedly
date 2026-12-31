"use client";

import type { LocaleCode } from "@/src/business/constants/localization";
import type { CategoryGroupOption } from "@/src/business/types/category";
import { mapCategoryGroupRowsToOptions } from "@/src/business/utils/categories";
import { createClient } from "@/src/business/utils/supabase/client";
import { useEffect, useState } from "react";

/** The category groups for the menu. Empty until they load, and on an error. */
export function useHeaderCategories(locale: LocaleCode): CategoryGroupOption[] {
  const [categoryGroups, setCategoryGroups] = useState<CategoryGroupOption[]>(
    [],
  );

  useEffect(() => {
    let isCancelled = false;

    const loadCategories = async () => {
      const { data } = await createClient()
        .from("category_groups")
        .select(
          "id, slug, name_ua, name_en, sort_order, categories(id, slug, name_ua, name_en, sort_order, is_featured)",
        )
        .order("sort_order", { ascending: true });

      if (!isCancelled) {
        setCategoryGroups(mapCategoryGroupRowsToOptions(data ?? [], locale));
      }
    };

    void loadCategories();

    return () => {
      isCancelled = true;
    };
  }, [locale]);

  return categoryGroups;
}
