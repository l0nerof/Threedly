import { loginWithEmailPassword } from "@/src/app/[locale]/(auth)/login/actions";
import { signupWithEmailPassword } from "@/src/app/[locale]/(auth)/signup/actions";
import { verifyEmailOtp } from "@/src/app/[locale]/(auth)/verify-email/actions";
import { vi } from "vitest";
import { describe, expect, it } from "../fixtures";

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "https://threedly.example" }),
}));
vi.mock("@/src/business/utils/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      signInWithPassword: async () => ({ error: null }),
      signUp: async () => ({ data: { user: null }, error: null }),
      verifyOtp: async () => ({ error: null }),
    },
    rpc: async () => ({ data: true, error: null }),
  }),
}));

const account = { email: " Anna@Example.com ", password: "Password123" };

describe("signing in and up", () => {
  it.each([
    ["/catalog?q=sofa", "/en/catalog?q=sofa"],
    [undefined, "/en"],
    // A server action can be called with anything.
    ["//evil.example", "/en"],
  ])("with %s leads to %s", async (next, nextPath) => {
    const visitor = { ...account, locale: "en", next };

    expect(await loginWithEmailPassword(visitor)).toEqual({
      ok: true,
      nextPath,
    });
    expect(await verifyEmailOtp({ ...visitor, token: "123456" })).toEqual({
      ok: true,
      nextPath,
    });
  });

  it("keeps the way back while a new member looks for the code", async () => {
    const visitor = { ...account, username: "anna", locale: "ua" };

    expect(
      await signupWithEmailPassword({ ...visitor, next: "/catalog/arc-lamp" }),
    ).toEqual({
      ok: true,
      nextPath:
        "/ua/verify-email?email=anna%40example.com&next=%2Fcatalog%2Farc-lamp",
    });
    expect(
      await signupWithEmailPassword({ ...visitor, next: "//evil.example" }),
    ).toEqual({
      ok: true,
      nextPath: "/ua/verify-email?email=anna%40example.com",
    });
  });
});
