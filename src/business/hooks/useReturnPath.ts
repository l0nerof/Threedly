"use client";

import { readReturnPath } from "@/src/business/utils/returnPath";
import { usePathname } from "@/src/i18n/routing";
import { useSearchParams } from "next/navigation";

/**
 * The page that is open, to come back to after signing in. Only for what shows
 * up once the browser knows that a guest is here: a prerendered page has no query.
 */
export function useReturnPath() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  return readReturnPath(search ? `${pathname}?${search}` : pathname);
}
