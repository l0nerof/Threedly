import messages from "@/messages/en.json";
import ProfileSettingsForm from "@/src/app/[locale]/(main-pages)/profile/settings/components/ProfileSettingsForm";
import Header from "@/src/business/components/Header";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import type { AnchorHTMLAttributes, ReactNode } from "react";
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

type ProfileRow = {
  avatar_path: string | null;
  bio: string;
  can_upload: boolean;
  plan_key: "free" | "pro" | "max";
  username: string;
};

const mocks = vi.hoisted(() => ({
  pathname: "/",
  search: "",
  profile: null as ProfileRow | null,
  routerReplaceMock: vi.fn(),
  categoryGroups: [
    {
      id: "group-furniture",
      slug: "furniture",
      name_ua: "Меблі",
      name_en: "Furniture",
      sort_order: 10,
      categories: [
        {
          id: "category-chairs",
          slug: "chairs",
          name_ua: "Стільці",
          name_en: "Chairs",
          sort_order: 10,
          is_featured: true,
        },
      ],
    },
  ],
}));

vi.mock("@/src/business/utils/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({
        data: {
          user: mocks.profile && { id: "user-1", email: "demo@threedly.local" },
        },
      }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
    },
    from: (table: string) => ({
      select: () =>
        table === "category_groups"
          ? { order: async () => ({ data: mocks.categoryGroups }) }
          : {
              eq: () => ({
                maybeSingle: async () => ({ data: mocks.profile }),
              }),
            },
    }),
  }),
}));

vi.mock("@/src/i18n/routing", () => ({
  Link: ({
    href,
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: mocks.routerReplaceMock }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock("next/image", () => ({
  default: ({ alt }: { alt?: string }) => (
    <span aria-label={alt} data-testid="mocked-next-image" />
  ),
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: () => {}, theme: "dark" }),
}));

function signIn(profile: Partial<ProfileRow> = {}) {
  mocks.profile = {
    avatar_path: null,
    bio: "",
    can_upload: false,
    plan_key: "free",
    username: "demo_studio",
    ...profile,
  };
}

function page(children: ReactNode) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <Header />
        {children}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}

/** Renders the header and waits until it knows who is looking at it. */
async function renderHeader(children?: ReactNode) {
  const view = render(page(children));
  await screen.findByRole("link", {
    name: mocks.profile ? /^Profile/ : "Login",
  });
  return { rerender: () => view.rerender(page(children)) };
}

function hrefOf(name: string | RegExp) {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("Header", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/en");
    mocks.pathname = "/";
    mocks.search = "";
    mocks.profile = null;
    mocks.routerReplaceMock.mockReset();
    // The menus measure themselves, which jsdom cannot do.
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
    vi.unstubAllGlobals();
  });

  it("offers guests to log in or sign up", async () => {
    await renderHeader();

    expect(hrefOf("Login")).toBe("/login");
    expect(hrefOf("Sign up")).toBe("/signup");
    expect(screen.queryByRole("link", { name: /^Profile/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Add a model" })).toBeNull();
  });

  it("brings guests back to the page that they sign in from", async () => {
    mocks.pathname = "/catalog";
    mocks.search = "category=chairs&page=2";
    const { rerender } = await renderHeader();
    const way = "?next=%2Fcatalog%3Fcategory%3Dchairs%26page%3D2";

    expect(hrefOf("Login")).toBe(`/login${way}`);
    expect(hrefOf("Sign up")).toBe(`/signup${way}`);

    mocks.pathname = "/pricing";
    mocks.search = "";
    rerender();
    expect(hrefOf("Login")).toBe("/login?next=%2Fpricing");
  });

  it("offers creators to add a model", async () => {
    signIn({ can_upload: true });
    await renderHeader();

    expect(hrefOf("Add a model")).toBe("/profile/uploads/new");
    expect(hrefOf(/^Profile/)).toBe("/profile");
    expect(screen.queryByRole("link", { name: "Login" })).toBeNull();
  });

  it("does not offer it to members who cannot upload", async () => {
    signIn({ can_upload: false });
    await renderHeader();

    expect(hrefOf(/^Profile/)).toBe("/profile");
    expect(screen.queryByRole("link", { name: "Add a model" })).toBeNull();
  });

  it("shows a new username as soon as the settings save it", async () => {
    signIn({ username: "demo_studio" });
    await renderHeader(
      <ProfileSettingsForm
        onSubmitAction={async () => ({ ok: true })}
        onUploadAvatarAction={vi.fn()}
        onRemoveAvatarAction={vi.fn()}
      />,
    );
    const header = within(screen.getByRole("banner"));
    expect(header.getByText("demo_studio")).not.toBeNull();

    const input = await screen.findByDisplayValue("demo_studio");
    // The action saves usernames in lower case.
    fireEvent.change(input, { target: { value: "Clay_Works" } });
    fireEvent.submit(input.closest("form")!);

    expect(await header.findByText("clay_works")).not.toBeNull();
    expect(header.getByText("CW")).not.toBeNull();
  });

  it.each([
    ["/catalog", "page"],
    ["/catalog/oak-chair", "true"],
    ["/pricing", null],
  ])("on %s marks the catalog link with %s", async (pathname, current) => {
    mocks.pathname = pathname;
    await renderHeader();

    expect(
      screen
        .getByRole("link", { name: "Catalog" })
        .getAttribute("aria-current"),
    ).toBe(current);
  });

  it("keeps the catalog's filters in another language", async () => {
    mocks.pathname = "/catalog";
    window.history.replaceState(null, "", "/en/catalog?group=furniture");
    await renderHeader();
    const choose = async (name: string) => {
      fireEvent.keyDown(
        screen.getByRole("button", { name: "Switch language" }),
        { key: "Enter" },
      );
      fireEvent.click(await screen.findByRole("menuitemradio", { name }));
    };

    await choose("English");
    expect(mocks.routerReplaceMock).not.toHaveBeenCalled();

    await choose("Ukrainian");
    expect(mocks.routerReplaceMock).toHaveBeenCalledExactlyOnceWith(
      "/catalog?group=furniture",
      { locale: "ua" },
    );
  });

  describe("mobile menu", () => {
    async function openMenu() {
      fireEvent.click(screen.getByRole("button", { name: "Menu" }));
      return within(await screen.findByRole("dialog", { name: "Menu" }));
    }

    it("lists category groups without their categories", async () => {
      await renderHeader();
      const menu = await openMenu();
      fireEvent.click(menu.getByRole("button", { name: "Categories" }));

      expect(
        (await menu.findByRole("link", { name: "Furniture" })).getAttribute(
          "href",
        ),
      ).toBe("/catalog?group=furniture");
      expect(menu.queryByRole("link", { name: "Chairs" })).toBeNull();
    });

    it("closes when the page changes without a click on its links", async () => {
      const { rerender } = await renderHeader();
      await openMenu();

      mocks.pathname = "/catalog";
      rerender();

      await waitFor(() => {
        expect(screen.queryByRole("dialog")).toBeNull();
      });
    });
  });
});
