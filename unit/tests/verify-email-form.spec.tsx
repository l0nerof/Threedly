import ua from "@/messages/ua.json";
import VerifyEmailForm from "@/src/app/[locale]/(auth)/components/VerifyEmailForm";
import { NextIntlClientProvider } from "next-intl";
import type { ComponentProps } from "react";
import { Toaster, toast } from "sonner";
import { vi } from "vitest";
import {
  act,
  afterEach,
  beforeEach,
  describe,
  expect,
  fireEvent,
  it,
  render,
  screen,
} from "../fixtures";
import { installMatchMediaMock } from "../mocks/match-media";

type Resend =
  typeof import("@/src/app/[locale]/(auth)/verify-email/actions").resendEmailOtp;
type Verify =
  typeof import("@/src/app/[locale]/(auth)/verify-email/actions").verifyEmailOtp;
type Router = ReturnType<typeof import("next/navigation").useRouter>;

const mocks = vi.hoisted(() => ({
  resend: vi.fn<Resend>(),
  verify: vi.fn<Verify>(),
  replace: vi.fn<Router["replace"]>(),
  refresh: vi.fn<Router["refresh"]>(),
}));

vi.mock("@/src/app/[locale]/(auth)/verify-email/actions", () => ({
  resendEmailOtp: mocks.resend,
  verifyEmailOtp: mocks.verify,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }),
}));

const initialTime = Date.UTC(2026, 9, 27, 12);
const email = "unit-otp@threedly.local";
const messages = ua.Auth.verifyEmail;
let view: ReturnType<typeof render> | undefined;
let cleanupMedia: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(initialTime);
  vi.clearAllMocks();
  mocks.resend.mockResolvedValue({ ok: true });
  mocks.verify.mockResolvedValue({ ok: true, nextPath: "/ua" });
  cleanupMedia = installMatchMediaMock().cleanup;
  // The code's input asks what lies over it, and jsdom has no layout.
  document.elementFromPoint = () => null;
  vi.stubGlobal(
    "ResizeObserver",
    class implements ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  view?.unmount();
  view = undefined;
  toast.dismiss();
  cleanupMedia();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function renderForm(
  initialEmail = email,
  props?: Partial<ComponentProps<typeof VerifyEmailForm>>,
) {
  view = render(
    <NextIntlClientProvider locale="ua" messages={ua} timeZone="UTC">
      <VerifyEmailForm initialEmail={initialEmail} {...props} />
      <Toaster theme="light" duration={Infinity} />
    </NextIntlClientProvider>,
  );
  return view;
}

const codeInput = () =>
  screen.getByLabelText<HTMLInputElement>(messages.otpLabel);

async function typeCode(value: string) {
  await act(async () => {
    fireEvent.change(codeInput(), { target: { value } });
  });
}

function resendButton() {
  return screen.getByRole("button", {
    name: /^(Надіслати код ще раз|Повторна відправка через|Надсилаємо)/,
  });
}

function expectRemaining(seconds: number) {
  expect(resendButton().textContent).toBe(
    `Повторна відправка через ${seconds}с`,
  );
  expect(resendButton().hasAttribute("disabled")).toBe(true);
}

function expectResendAvailable() {
  expect(resendButton().textContent).toBe(messages.resend);
  expect(resendButton().hasAttribute("disabled")).toBe(false);
}

describe("the code from the email", () => {
  it("is sent by its last digit, once, and leads on past the form", async () => {
    mocks.verify.mockResolvedValue({ ok: true, nextPath: "/ua/pricing" });
    renderForm(email, { next: "/pricing" });
    await typeCode("12345");
    expect(mocks.verify).not.toHaveBeenCalled();

    await typeCode("123456");
    expect(mocks.verify).toHaveBeenCalledExactlyOnceWith({
      email,
      token: "123456",
      locale: "ua",
      next: "/pricing",
    });
    expect(mocks.replace).toHaveBeenCalledExactlyOnceWith("/ua/pricing");
  });

  it("stays to be corrected when it is wrong, and is sent again by the button", async () => {
    mocks.verify.mockResolvedValue({ ok: false, error: "codeExpired" });
    renderForm();
    await typeCode("123456");
    expect(screen.getByRole("alert").textContent).toBe(
      messages.errors.codeExpired,
    );
    expect(codeInput().value).toBe("123456");

    await typeCode("123457");
    expect(mocks.verify).toHaveBeenCalledOnce();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: messages.submit }));
    });
    expect(mocks.verify.mock.lastCall?.[0].token).toBe("123457");
  });

  it("is not sent twice while the server looks at it", async () => {
    mocks.verify.mockReturnValue(new Promise(() => {}));
    renderForm();
    await typeCode("123456");
    await typeCode("12345");
    await typeCode("123457");
    expect(mocks.verify).toHaveBeenCalledOnce();
  });

  it("can be asked for at once by those who come from login", async () => {
    renderForm(email, { isCodeSent: false });
    expectResendAvailable();
    await act(async () => {
      fireEvent.click(resendButton());
    });
    expect(mocks.resend).toHaveBeenCalledExactlyOnceWith({
      email,
      locale: "ua",
    });
    expectRemaining(60);
  });
});

describe("email verification resend cooldown", () => {
  it("blocks early resend and enables it at the sixty-second deadline", () => {
    renderForm();
    expectRemaining(60);
    act(() => vi.advanceTimersByTime(59_999));
    expectRemaining(1);
    fireEvent.click(resendButton());
    expect(mocks.resend).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expectResendAvailable();
  });

  it("a delayed interval uses elapsed time instead of waiting for sixty callbacks", () => {
    renderForm();
    vi.setSystemTime(initialTime + 65_000);
    act(() => vi.advanceTimersByTime(1000));
    expectResendAvailable();
  });

  it("updates immediately on focus after the deadline without a timer callback", () => {
    renderForm();
    vi.setSystemTime(initialTime + 70_000);
    fireEvent.focus(window);
    expectResendAvailable();
  });

  it("recalculates rounded remaining time on visibility changes and never enables early", () => {
    renderForm();
    vi.setSystemTime(initialTime + 12_500);
    fireEvent(document, new Event("visibilitychange"));
    expectRemaining(48);
    vi.setSystemTime(initialTime + 59_999);
    fireEvent(document, new Event("visibilitychange"));
    expectRemaining(1);
    vi.setSystemTime(initialTime + 60_000);
    fireEvent(document, new Event("visibilitychange"));
    expectResendAvailable();
  });

  it("starts a fresh deadline only after a successful resend and makes room for the new code", async () => {
    let resolveResend: (result: Awaited<ReturnType<Resend>>) => void = () => {};
    mocks.resend.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveResend = resolve;
      }),
    );
    renderForm();
    await typeCode("12345");
    act(() => vi.advanceTimersByTime(60_000));
    resendButton().focus();
    fireEvent.click(resendButton());
    expect(resendButton().textContent).toBe(messages.resending);
    expect(resendButton().hasAttribute("disabled")).toBe(true);
    fireEvent.click(resendButton());
    expect(mocks.resend).toHaveBeenCalledTimes(1);
    expect(mocks.resend).toHaveBeenCalledWith({ email, locale: "ua" });
    vi.setSystemTime(initialTime + 90_000);
    await act(async () => {
      resolveResend({ ok: true });
    });
    expectRemaining(60);
    expect(codeInput().value).toBe("");
    expect(document.activeElement).toBe(codeInput());
    act(() => vi.advanceTimersByTime(59_000));
    expectRemaining(1);
    act(() => vi.advanceTimersByTime(1000));
    expectResendAvailable();
  });

  it("shows resend failure without restarting the cooldown and allows a successful retry", async () => {
    mocks.resend.mockResolvedValueOnce({ ok: false, error: "rateLimit" });
    renderForm();
    await typeCode("65432");
    act(() => vi.advanceTimersByTime(60_000));
    await act(async () => {
      fireEvent.click(resendButton());
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });
    expect(screen.getByText(messages.errors.rateLimit)).toBeTruthy();
    expectResendAvailable();
    expect(codeInput().value).toBe("65432");
    await act(async () => {
      fireEvent.click(resendButton());
    });
    expect(mocks.resend).toHaveBeenCalledTimes(2);
    expectRemaining(60);
  });

  it("does not enable resend without an email even after the deadline", () => {
    renderForm("");
    vi.setSystemTime(initialTime + 70_000);
    fireEvent.focus(window);
    expect(resendButton().hasAttribute("disabled")).toBe(true);
    fireEvent.click(resendButton());
    expect(mocks.resend).not.toHaveBeenCalled();
  });

  it("removes timer and focus/visibility subscriptions on unmount", () => {
    const removeFocus = vi.spyOn(window, "removeEventListener");
    const removeVisibility = vi.spyOn(document, "removeEventListener");
    const clearTimer = vi.spyOn(window, "clearInterval");
    const form = renderForm();
    form.unmount();
    expect(removeFocus).toHaveBeenCalledWith("focus", expect.any(Function));
    expect(removeVisibility).toHaveBeenCalledWith(
      "visibilitychange",
      expect.any(Function),
    );
    expect(clearTimer).toHaveBeenCalled();
    vi.setSystemTime(initialTime + 70_000);
    fireEvent.focus(window);
    fireEvent(document, new Event("visibilitychange"));
    expect(mocks.resend).not.toHaveBeenCalled();
  });
});
