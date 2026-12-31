import { LocaleCode } from "../constants/localization";

type AuthPage = "/login" | "/signup" | "/verify-email" | "/forgot-password";

const AUTH_PAGES: string[] = [
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
];
const LOCALE_PREFIX = new RegExp(
  `^/(?:${Object.values(LocaleCode).join("|")})(?=[/?#]|$)`,
);

/**
 * The page that signing in leads back to, without its locale. Null for the
 * home page, where it leads anyway, and for all that is not a page of this site.
 */
export function readReturnPath(
  value: string | string[] | null | undefined,
): string | null {
  // To a browser a backslash is a slash, and a tab or a line break is nothing.
  if (typeof value !== "string" || !/^\/[^\\\s]*$/.test(value)) return null;

  const page = value.replace(LOCALE_PREFIX, "");
  const returnPath = page.startsWith("/") ? page : `/${page}`;
  const [pathname] = returnPath.split(/[?#]/);

  if (returnPath === "/" || pathname.includes("//")) return null;
  return AUTH_PAGES.includes(pathname) ? null : returnPath;
}

/** The address of an auth page that knows where to lead back to, and the email. */
export function authHref(
  page: AuthPage,
  query: { email?: string | null; from?: "login"; next?: string | null },
) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value) params.set(name, value);
  }
  const search = params.toString();
  return search ? `${page}?${search}` : page;
}
