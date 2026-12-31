import messages from "@/messages/en.json";
import { ProfileSidebar } from "@/src/app/[locale]/(main-pages)/profile/components/ProfileSidebar";
import { PROFILE_UPDATED_EVENT } from "@/src/business/constants/profileEvents";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import {
  act,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  render,
  screen,
} from "../fixtures";
import { addDesigner, database, resetDatabase } from "../mocks/database";
import {
  type MatchMediaController,
  installMatchMediaMock,
} from "../mocks/match-media";
import {
  resetUrlFiltersNavigation,
  urlFiltersNavigation,
} from "../mocks/url-filters";

vi.mock("@/src/business/utils/supabase/client", async () => {
  const { createDatabaseClientMock } = await import("../mocks/database");
  return { createClient: createDatabaseClientMock };
});

vi.mock("@/src/app/[locale]/(main-pages)/profile/settings/actions", () => ({
  signOutAction: vi.fn(),
}));

vi.mock("next/navigation", async () => ({
  ...(await import("../mocks/url-filters")).createUrlFiltersNavigationMock(),
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
}));

let media: MatchMediaController;

beforeEach(() => {
  media = installMatchMediaMock();
  resetDatabase();
  resetUrlFiltersNavigation();
  urlFiltersNavigation.pathname = "/en/profile";
});

afterEach(() => media.cleanup());

function show() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ProfileSidebar />
    </NextIntlClientProvider>,
  );
}

describe("Profile sidebar", () => {
  it.each([
    [true, ["/en/designers/anna_studio"]],
    [false, []],
  ])(
    "with can_upload %j links to the public pages %j",
    async (can_upload, hrefs) => {
      addDesigner("anna_studio", { can_upload });
      database.viewerId = "anna_studio";
      show();

      await screen.findByText("@anna_studio");

      expect(
        screen
          .queryAllByRole("link", { name: "Public profile" })
          .map((link) => link.getAttribute("href")),
      ).toEqual(hrefs);
    },
  );

  it.each([
    ["/en/profile", "Overview"],
    ["/en/profile/library", "My Library"],
    ["/en/profile/uploads", "My models"],
  ])("marks only the open section on %s", (pathname, name) => {
    urlFiltersNavigation.pathname = pathname;
    show();

    expect(
      screen
        .getAllByRole("link")
        .filter((link) => link.hasAttribute("aria-current"))
        .map((link) => [link.textContent, link.getAttribute("aria-current")]),
    ).toEqual([[name, "page"]]);
  });

  it("leaves the whole page to the editor of a model", () => {
    urlFiltersNavigation.pathname = "/en/profile/uploads/new";
    const { container } = show();

    expect(container.innerHTML).toBe("");
  });

  it("follows a name that was just changed in the settings", async () => {
    addDesigner("anna_studio");
    database.viewerId = "anna_studio";
    show();
    await screen.findByText("@anna_studio");

    act(() => {
      window.dispatchEvent(
        new CustomEvent(PROFILE_UPDATED_EVENT, {
          detail: { username: "anna_clay" },
        }),
      );
    });

    expect(screen.getByText("@anna_clay")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "Public profile" }).getAttribute("href"),
    ).toBe("/en/designers/anna_clay");
  });
});
