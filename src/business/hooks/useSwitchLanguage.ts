import { usePathname, useRouter } from "@/src/i18n/routing";
import { useLocale } from "next-intl";

/** Shows the page that is open in another language. */
export function useSwitchLanguage() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (value: string) => {
    if (value === locale) return;
    // The query holds the catalog's filters.
    router.replace(pathname + window.location.search, { locale: value });
  };
}
