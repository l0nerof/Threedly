import type { CatalogModel } from "@/src/business/types/catalog";
import { formatFileSize } from "@/src/business/utils/formatFileSize";
import { intlLocale } from "@/src/business/utils/intlLocale";

/** What a model's file is, in words. Null stands for what is not known. */
export function modelFacts(
  {
    file_format,
    file_size_bytes,
    polygon_count,
  }: Pick<CatalogModel, "file_format" | "file_size_bytes" | "polygon_count">,
  locale: string,
) {
  return {
    format: file_format?.toUpperCase() ?? null,
    size:
      typeof file_size_bytes === "number"
        ? formatFileSize(file_size_bytes, locale)
        : null,
    polygons: polygon_count?.toLocaleString(intlLocale(locale)) ?? null,
  };
}
