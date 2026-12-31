import { fetchCatalogModelsCount } from "@/src/app/[locale]/(main-pages)/catalog/actions";
import { catalogQueryKeys } from "@/src/business/queries/catalog";
import type { CatalogFilterValues } from "@/src/business/types/catalog";
import { useQuery } from "@tanstack/react-query";

type UseCatalogModelsCountParams = CatalogFilterValues & {
  search?: string;
};

/** How many models a set of filters would leave, before it is applied. */
export function useCatalogModelsCount({
  search,
  groups,
  categories,
  plans,
  formats,
}: UseCatalogModelsCountParams) {
  return useQuery({
    queryKey: catalogQueryKeys.modelCount({
      search,
      groups,
      categories,
      plans,
      formats,
    }),
    queryFn: () =>
      fetchCatalogModelsCount({ search, groups, categories, plans, formats }),
    placeholderData: (previousData) => previousData,
  });
}
