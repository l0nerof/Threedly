/** For a section's link: "page" on its own page, "true" on the pages under it. */
export function ariaCurrent(
  pathname: string,
  link: string,
): "page" | "true" | undefined {
  if (pathname === link) return "page";
  return pathname.startsWith(`${link}/`) ? "true" : undefined;
}
