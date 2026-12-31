import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { describe, expect, it } from "../fixtures";

describe("the way back after signing in", () => {
  it.each([
    ["/catalog", "/catalog"],
    ["/catalog?q=диван&page=2", "/catalog?q=диван&page=2"],
    ["/catalog/arc-lamp#files", "/catalog/arc-lamp#files"],
    [
      "/profile/library?tab=favoriteModels",
      "/profile/library?tab=favoriteModels",
    ],
    ["/loginova", "/loginova"],
    // The language is the one of the page where the person signs in.
    ["/ua/catalog", "/catalog"],
    ["/en/catalog?page=2", "/catalog?page=2"],
    ["/en?from=mail", "/?from=mail"],
    ["/english", "/english"],
  ])("leads from %s to %s", (value, page) => {
    expect(readReturnPath(value)).toBe(page);
  });

  it.each([
    undefined,
    null,
    "",
    ["/catalog", "/pricing"],
    // Nothing to come back to: signing in leads home anyway.
    "/",
    "/ua",
    "/en/",
    // Other sites, also the way only a browser reads them.
    "https://evil.example",
    "//evil.example",
    "/ua//evil.example",
    "/\\evil.example",
    "/catalog\\..\\evil",
    "/\t/evil.example",
    "/\n/evil.example",
    "javascript:alert(1)",
    "catalog",
    // The pages for signing in itself.
    "/login",
    "/en/signup?next=/catalog",
    "/verify-email?email=anna@example.com",
    "/forgot-password",
    "/reset-password",
  ])("leads home from %j", (value) => {
    expect(readReturnPath(value)).toBeNull();
  });

  it("travels in the address of an auth page, next to the email", () => {
    expect(authHref("/login", { next: "/catalog?q=a&page=2" })).toBe(
      "/login?next=%2Fcatalog%3Fq%3Da%26page%3D2",
    );
    expect(
      authHref("/verify-email", {
        email: "anna+3d@example.com",
        next: "/pricing",
      }),
    ).toBe("/verify-email?email=anna%2B3d%40example.com&next=%2Fpricing");
    expect(authHref("/signup", { email: "", next: null })).toBe("/signup");
  });
});
