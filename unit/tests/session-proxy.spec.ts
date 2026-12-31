// @vitest-environment node
import { proxy } from "@/src/proxy";
import { NextRequest } from "next/server";
import { vi } from "vitest";
import { beforeEach, describe, expect, it } from "../fixtures";

const session = vi.hoisted(() => ({ isMember: false }));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getClaims: async () => ({
        data: session.isMember ? { claims: { sub: "user-1" } } : null,
      }),
    },
  }),
}));

/** Where the proxy sends a visitor of the address, or null when it lets them in. */
async function sentTo(address: string) {
  const response = await proxy(
    new NextRequest(`https://threedly.example${address}`),
  );
  const location = response.headers.get("location");
  if (!location) return null;
  const { pathname, search } = new URL(location, "https://threedly.example");
  return pathname + search;
}

beforeEach(() => {
  session.isMember = false;
});

describe("the proxy", () => {
  it.each([
    ["/ua/profile", "/ua/login?next=%2Fprofile"],
    [
      "/en/profile/library?tab=favoriteModels&page=2",
      "/en/login?next=%2Fprofile%2Flibrary%3Ftab%3DfavoriteModels%26page%3D2",
    ],
    ["/profile/uploads/new", "/ua/login?next=%2Fprofile%2Fuploads%2Fnew"],
    // The router reads this as `/ua/profile/settings`.
    ["/ua/%70rofile/settings", "/ua/login?next=%2F%2570rofile%2Fsettings"],
  ])("sends a guest from %s to sign in and back", async (address, login) => {
    expect(await sentTo(address)).toBe(login);
  });

  it.each([
    "/ua",
    "/en/catalog?q=sofa",
    "/ua/designers/anna",
    "/ua/login?next=/profile",
    // The page itself says that there is no such page.
    "/ua/this-route-does-not-exist",
    "/en/profiles",
  ])("lets a guest in at %s", async (address) => {
    expect(await sentTo(address)).toBeNull();
  });

  it("lets a member into the profile", async () => {
    session.isMember = true;
    expect(await sentTo("/ua/profile/library")).toBeNull();
  });
});
