import { intlLocale } from "@/src/business/utils/intlLocale";

/** "1.8 MB", or whole kilobytes below a megabyte: "717 kB", never "0 MB". */
export function formatFileSize(bytes: number, locale: string): string {
  const kilobytes = Math.ceil(bytes / 1_000);
  const isSmall = kilobytes < 1_000;

  return new Intl.NumberFormat(intlLocale(locale), {
    style: "unit",
    unit: isSmall ? "kilobyte" : "megabyte",
    maximumFractionDigits: 1,
  }).format(isSmall ? kilobytes : bytes / 1_000_000);
}
