import messages from "@/messages/en.json";
import { ProfileSidebar } from "@/src/app/[locale]/(main-pages)/profile/components/ProfileSidebar";
import { SidebarProvider } from "@/src/shared/components/Sidebar";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import {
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
import { resetUrlFiltersNavigation } from "../mocks/url-filters";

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
});

afterEach(() => media.cleanup());

describe("Profile sidebar", () => {
  it.each([
    [true, ["/en/designers/anna_studio"]],
    [false, []],
  ])(
    "with can_upload %j links to the public pages %j",
    async (can_upload, hrefs) => {
      addDesigner("anna_studio", { can_upload });
      database.viewerId = "anna_studio";
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <SidebarProvider>
            <ProfileSidebar />
          </SidebarProvider>
        </NextIntlClientProvider>,
      );

      await screen.findByText("anna_studio");

      expect(
        screen
          .queryAllByRole("link", { name: "View public profile" })
          .map((link) => link.getAttribute("href")),
      ).toEqual(hrefs);
    },
  );
});
