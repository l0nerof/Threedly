import {
  type DesignersFilterValues,
  designerLevelValues,
} from "@/src/business/types/designer";
import { parseListParam, splitParam } from "@/src/shared/hooks/use-url-filters";

export function readDesignersFilters(
  params: URLSearchParams,
): DesignersFilterValues {
  return {
    groups: splitParam(params.get("groups")),
    levels: parseListParam(params.get("levels"), designerLevelValues),
  };
}

/** The filters as search params, null for the ones that are not set. */
export function designersFilterParams({
  groups,
  levels,
}: DesignersFilterValues) {
  return {
    groups: groups.join(",") || null,
    levels: levels.join(",") || null,
  };
}
