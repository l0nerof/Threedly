import messages from "@/messages/en.json";
import Header from "@/src/business/components/Header";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes } from "react";
import { Toaster, toast } from "sonner";
import { vi } from "vitest";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
  within,
} from "../fixtures";
import {
  addDesigner,
  addDownload,
  database,
  resetDatabase,
} from "../mocks/database";
import {
  type MatchMediaController,
  installMatchMediaMock,
} from "../mocks/match-media";

const mocks = vi.hoisted(() => ({
  pathname: "/",
  replace: vi.fn(),
  setTheme: vi.fn(),
}));

vi.mock("@/src/business/utils/supabase/client", async () => ({
  createClient: (await import("../mocks/database")).createDatabaseClientMock,
}));

vi.mock("@/src/i18n/routing", () => ({
  Link: ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props} />
  ),
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: mocks.setTheme, theme: "dark" }),
}));

const MEMBER = "00000000-0000-4000-8000-00000000a001";
let media: MatchMediaController;

function signIn(profile: Parameters<typeof addDesigner>[1] = {}) {
  addDesigner("demo_studio", { id: MEMBER, can_upload: false, ...profile });
  database.viewerId = MEMBER;
}

/** Opens the menu behind the member's picture, or the one that phones have. */
async function openMenu(name: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <Header />
        <Toaster />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
  await screen.findByRole("button", { name: "Account menu" });
  fireEvent.click(screen.getByRole("button", { name }));
  return within(await screen.findByRole("dialog", { name }));
}

describe("Account menu", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/en");
    mocks.pathname = "/";
    vi.clearAllMocks();
    resetDatabase();
    media = installMatchMediaMock();
    // The menu measures itself, which jsdom cannot do.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    toast.dismiss();
    media.cleanup();
    vi.unstubAllGlobals();
  });

  describe.each(["Account menu", "Menu"])("in the «%s»", (name) => {
    it.each([
      [true, ["/profile/library", "/profile/uploads", "/profile/settings"]],
      [false, ["/profile/library", "/profile/settings"]],
    ])(
      "with can_upload %j the member's sections are %j",
      async (can_upload, sections) => {
        signIn({ can_upload, plan_key: "pro" });
        const menu = await openMenu(name);

        const card = menu.getByRole("link", { name: /demo_studio/ });
        expect(card.getAttribute("href")).toBe("/profile");
        expect(card.textContent).toContain("Pro");
        expect(
          within(menu.getByRole("navigation", { name: "Dashboard sections" }))
            .getAllByRole("link")
            .map((link) => link.getAttribute("href")),
        ).toEqual(sections);
      },
    );

    it("says what is left of the month's downloads", async () => {
      signIn();
      addDownload(MEMBER, "model-1");
      addDownload(MEMBER, "model-2");
      const menu = await openMenu(name);

      await menu.findByText("3 of 5 downloads left this month.");
      expect(menu.queryByRole("link", { name: "See the plans" })).toBeNull();
    });

    it("signs out and leaves the page to a guest", async () => {
      signIn();
      const menu = await openMenu(name);

      fireEvent.click(menu.getByRole("button", { name: "Sign out" }));

      await screen.findByRole("link", { name: "Login" });
      expect(screen.queryByRole("button", { name: "Account menu" })).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("leads to the plans when nothing is left", async () => {
    signIn({ downloads_limit_monthly: 1 });
    addDownload(MEMBER, "model-1");
    const menu = await openMenu("Account menu");

    await menu.findByText(/^You have used 1 of 1 downloads this month\. /);
    expect(
      menu.getByRole("link", { name: "See the plans" }).getAttribute("href"),
    ).toBe("/pricing");
  });

  it("changes the theme and the language, with the catalog's filters", async () => {
    signIn();
    mocks.pathname = "/catalog";
    window.history.replaceState(null, "", "/en/catalog?group=furniture");
    const menu = await openMenu("Account menu");
    const choice = (name: string) => menu.getByRole("button", { name });

    expect(choice("Dark").getAttribute("aria-pressed")).toBe("true");
    expect(choice("Light").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(choice("Light"));
    expect(mocks.setTheme).toHaveBeenCalledExactlyOnceWith("light");

    fireEvent.click(choice("English"));
    expect(mocks.replace).not.toHaveBeenCalled();
    fireEvent.click(choice("Ukrainian"));
    expect(mocks.replace).toHaveBeenCalledExactlyOnceWith(
      "/catalog?group=furniture",
      { locale: "ua" },
    );
  });

  it("says that signing out has failed and stays open", async () => {
    signIn();
    database.broken.add("auth");
    const menu = await openMenu("Account menu");

    fireEvent.click(menu.getByRole("button", { name: "Sign out" }));

    await screen.findByText("Unable to sign out. Please try again.");
    await waitFor(() =>
      expect(
        menu
          .getByRole("button", { name: "Sign out" })
          .getAttribute("aria-disabled"),
      ).toBe("false"),
    );
  });

  it.each(["/profile/uploads/new", "/profile/uploads/draft-1"])(
    "has no way out of the account on %s, where work may be unsaved",
    async (pathname) => {
      mocks.pathname = pathname;
      signIn({ can_upload: true });
      const menu = await openMenu("Account menu");

      menu.getByRole("link", { name: "Settings" });
      expect(menu.queryByRole("button", { name: "Sign out" })).toBeNull();
    },
  );
});
