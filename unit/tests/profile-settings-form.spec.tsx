import messages from "@/messages/en.json";
import ProfileSettingsForm from "@/src/app/[locale]/(main-pages)/profile/settings/components/ProfileSettingsForm";
import { designersQueryKeys } from "@/src/business/queries/designers";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { vi } from "vitest";
import {
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
  waitFor,
} from "../fixtures";

const mocks = vi.hoisted(() => ({
  avatarPath: null as string | null,
  refreshMock: vi.fn(),
  toastErrorMock: vi.fn(),
  toastSuccessMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mocks.refreshMock,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    error: mocks.toastErrorMock,
    success: mocks.toastSuccessMock,
  },
}));

vi.mock("@/src/business/utils/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: "user-1", email: "demo@threedly.local" } },
      })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn(async () => ({
            data: {
              avatar_path: mocks.avatarPath,
              bio: "Old profile bio",
              username: "demo_studio",
            },
          })),
        })),
      })),
    })),
  }),
}));

function renderProfileSettingsForm() {
  const queryClient = new QueryClient();
  const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries");
  const onSubmitAction = vi.fn(async () => ({ ok: true as const }));
  const onUploadAvatarAction = vi.fn(async () => ({ ok: true as const }));
  const onRemoveAvatarAction = vi.fn(async () => ({ ok: true as const }));

  render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <ProfileSettingsForm
          onSubmitAction={onSubmitAction}
          onUploadAvatarAction={onUploadAvatarAction}
          onRemoveAvatarAction={onRemoveAvatarAction}
        />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );

  return {
    invalidateQueriesSpy,
    onRemoveAvatarAction,
    onSubmitAction,
    onUploadAvatarAction,
  };
}

beforeEach(() => {
  mocks.avatarPath = null;
  mocks.toastErrorMock.mockReset();
});

describe("ProfileSettingsForm", () => {
  it("invalidates cached designers data after profile details are saved", async () => {
    const { invalidateQueriesSpy } = renderProfileSettingsForm();

    const usernameInput = await screen.findByLabelText("Username");
    await waitFor(() => {
      expect((usernameInput as HTMLInputElement).value).toBe("demo_studio");
    });

    fireEvent.change(usernameInput, {
      target: { value: "updated_studio" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: designersQueryKeys.root,
      });
    });
    expect(mocks.refreshMock).toHaveBeenCalled();
  });

  it("shows the profile as others will see it while it is being changed", async () => {
    renderProfileSettingsForm();
    const preview = screen.getByRole("region", {
      name: "How others see your profile",
    });
    await screen.findByLabelText("Username");
    expect(preview.textContent).toContain("@demo_studio");
    expect(preview.textContent).toContain("Old profile bio");

    fireEvent.change(screen.getByLabelText("Username"), {
      target: { value: " New_Studio " },
    });
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "I model lamps." },
    });

    expect(preview.textContent).toContain("@new_studio");
    expect(preview.textContent).toContain("I model lamps.");
    expect(preview.textContent).not.toContain("Old profile bio");
  });

  it("offers to remove only a photo that is there, and hands the focus on after it", async () => {
    mocks.avatarPath = "https://threedly.local/photo.png";
    const { onRemoveAvatarAction } = renderProfileSettingsForm();
    const remove = await screen.findByRole("button", { name: "Remove photo" });
    remove.focus();
    fireEvent.click(remove);

    const upload = await screen.findByRole("button", { name: "Upload photo" });
    expect(document.activeElement).toBe(upload);
    expect(screen.queryByRole("button", { name: "Remove photo" })).toBeNull();
    expect(onRemoveAvatarAction).toHaveBeenCalledOnce();
  });

  it("says so when the server cannot be reached, whatever was being changed", async () => {
    mocks.avatarPath = "https://threedly.local/photo.png";
    const { onRemoveAvatarAction, onSubmitAction, onUploadAvatarAction } =
      renderProfileSettingsForm();
    for (const action of [
      onSubmitAction,
      onUploadAvatarAction,
      onRemoveAvatarAction,
    ])
      action.mockRejectedValue(new TypeError("Failed to fetch"));
    const toastsUpTo = (count: number) =>
      waitFor(() =>
        expect(mocks.toastErrorMock.mock.calls).toEqual(
          Array.from({ length: count }, () => ["Failed to save changes."]),
        ),
      );
    fireEvent.change(await screen.findByLabelText("Username"), {
      target: { value: "updated_studio" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await toastsUpTo(1);
    fireEvent.change(document.querySelector('input[type="file"]')!, {
      target: { files: [new File(["photo"], "me.png", { type: "image/png" })] },
    });
    await toastsUpTo(2);
    fireEvent.click(screen.getByRole("button", { name: "Remove photo" }));
    await toastsUpTo(3);

    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Save changes" })
        .disabled,
    ).toBe(false);
  });
});
