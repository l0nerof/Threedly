import { fetchDesigners } from "@/src/app/[locale]/(main-pages)/designers/actions";
import type { Designer } from "@/src/business/types/designer";

const POPULAR_DESIGNERS_COUNT = 6;

/** The designers whose published models are downloaded the most. */
export async function fetchPopularDesigners(): Promise<Designer[]> {
  const { designers } = await fetchDesigners({ page: 1, sort: "popular" });

  return designers
    .filter(({ model_count }) => model_count > 0)
    .slice(0, POPULAR_DESIGNERS_COUNT);
}
