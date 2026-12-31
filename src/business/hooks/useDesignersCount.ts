import { fetchDesignersCount } from "@/src/app/[locale]/(main-pages)/designers/actions";
import { designersQueryKeys } from "@/src/business/queries/designers";
import type { DesignersFilterValues } from "@/src/business/types/designer";
import { useQuery } from "@tanstack/react-query";

type UseDesignersCountParams = DesignersFilterValues & {
  search?: string;
};

/** How many designers a set of filters would leave, before it is applied. */
export function useDesignersCount({
  groups,
  search,
  levels,
}: UseDesignersCountParams) {
  return useQuery({
    queryKey: designersQueryKeys.count({
      groups,
      search,
      levels,
    }),
    queryFn: () => fetchDesignersCount({ groups, search, levels }),
    placeholderData: (previousData) => previousData,
  });
}
