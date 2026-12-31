import ua from "@/messages/ua.json";
import ForgotPasswordForm from "@/src/app/[locale]/(auth)/components/ForgotPasswordForm";
import LoginForm from "@/src/app/[locale]/(auth)/components/LoginForm";
import SignupForm from "@/src/app/[locale]/(auth)/components/SignupForm";
import VerifyEmailForm from "@/src/app/[locale]/(auth)/components/VerifyEmailForm";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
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
  waitFor,
} from "../fixtures";
import {
  urlFiltersNavigation as navigation,
  resetUrlFiltersNavigation,
} from "../mocks/url-filters";

type LogIn =
  typeof import("@/src/app/[locale]/(auth)/login/actions").loginWithEmailPassword;
type SignUp =
  typeof import("@/src/app/[locale]/(auth)/signup/actions").signupWithEmailPassword;
type SendLink =
  typeof import("@/src/app/[locale]/(auth)/forgot-password/actions").sendPasswordResetEmail;
type VerifyCode =
  typeof import("@/src/app/[locale]/(auth)/verify-email/actions").verifyEmailOtp;
type SendCode =
  typeof import("@/src/app/[locale]/(auth)/verify-email/actions").resendEmailOtp;

const actions = vi.hoisted(() => ({
  logIn: vi.fn<LogIn>(),
  signUp: vi.fn<SignUp>(),
  sendLink: vi.fn<SendLink>(),
  verifyCode: vi.fn<VerifyCode>(),
  sendCode: vi.fn<SendCode>(),
}));
const toastError = vi.hoisted(() => vi.fn());

vi.mock("@/src/app/[locale]/(auth)/login/actions", () => ({
  loginWithEmailPassword: actions.logIn,
}));
vi.mock("@/src/app/[locale]/(auth)/signup/actions", () => ({
  signupWithEmailPassword: actions.signUp,
}));
vi.mock("@/src/app/[locale]/(auth)/forgot-password/actions", () => ({
  sendPasswordResetEmail: actions.sendLink,
}));
vi.mock("@/src/app/[locale]/(auth)/verify-email/actions", () => ({
  verifyEmailOtp: actions.verifyCode,
  resendEmailOtp: actions.sendCode,
}));
vi.mock("sonner", () => ({ toast: { error: toastError, success: vi.fn() } }));
vi.mock("next/navigation", async () => ({
  ...(await import("../mocks/url-filters")).createUrlFiltersNavigationMock(),
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
}));

beforeEach(() => {
  resetUrlFiltersNavigation();
  actions.logIn.mockReset().mockResolvedValue({ ok: false, error: "generic" });
  actions.signUp.mockReset().mockResolvedValue({ ok: false, error: "generic" });
  actions.sendLink.mockReset().mockResolvedValue({ ok: true });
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const page = (form: ReactElement) => (
  <NextIntlClientProvider locale="ua" messages={ua} timeZone="UTC">
    {form}
  </NextIntlClientProvider>
);

function typeInto(label: string, value: string) {
  fireEvent.input(screen.getByLabelText(label), { target: { value } });
}

function send(submit: string) {
  const terms = screen.queryByRole("checkbox");
  if (terms) fireEvent.click(terms);
  fireEvent.click(screen.getByRole("button", { name: submit }));
}

const forms = [
  {
    name: "login",
    form: <LoginForm />,
    typed: { Email: "anna@example.com", Пароль: "Password123" },
    submit: ua.Auth.login.submit,
    action: actions.logIn,
    sent: { email: "anna@example.com", password: "Password123" },
    failure: "Не вдалося увійти. Спробуйте ще раз.",
  },
  {
    name: "signup",
    form: <SignupForm />,
    typed: {
      [ua.Auth.signup.usernameLabel]: "anna_studio",
      Email: "anna@example.com",
      Пароль: "Password123",
    },
    submit: ua.Auth.signup.submit,
    action: actions.signUp,
    sent: {
      username: "anna_studio",
      email: "anna@example.com",
      password: "Password123",
    },
    failure: "Не вдалося створити акаунт. Спробуйте ще раз.",
  },
  {
    name: "password recovery",
    form: <ForgotPasswordForm />,
    typed: { Email: "anna@example.com" },
    submit: ua.Auth.forgotPassword.submit,
    action: actions.sendLink,
    sent: { email: "anna@example.com" },
    failure: "Не вдалося надіслати лист для скидання пароля. Спробуйте ще раз.",
  },
];

describe("the forms for signing in and up", () => {
  it.each(forms)(
    "$name keeps what was typed before its scripts came",
    async ({ form, typed, submit, action, sent }) => {
      const container = document.body.appendChild(
        document.createElement("div"),
      );
      container.innerHTML = renderToString(page(form));
      for (const [label, value] of Object.entries(typed))
        typeInto(label, value);

      render(page(form), { container, hydrate: true });

      for (const [label, value] of Object.entries(typed))
        expect(screen.getByLabelText<HTMLInputElement>(label).value).toBe(
          value,
        );
      send(submit);
      await waitFor(() =>
        expect(action).toHaveBeenCalledWith({ ...sent, locale: "ua" }),
      );
    },
  );

  it.each(forms)(
    "$name says what is wrong when it is sent, and not when a field is left",
    async ({ form, typed, submit, action }) => {
      render(page(form));
      const errors = () => screen.queryAllByRole("alert").length;
      const fields = Object.entries(typed);
      // An error that comes with the press of a link takes the link from under the mouse.
      for (const [label] of fields)
        fireEvent.blur(screen.getByLabelText(label));
      await act(() => new Promise((done) => setTimeout(done)));
      expect(errors()).toBe(0);

      send(submit);
      await waitFor(() => expect(errors()).toBe(fields.length));

      const [label, value] = fields[0];
      typeInto(label, value);
      await waitFor(() => expect(errors()).toBe(fields.length - 1));
      expect(action).not.toHaveBeenCalled();
    },
  );

  it("the rule for a field gives its place to what is wrong with it", async () => {
    render(page(<SignupForm />));
    const password = screen.getByLabelText("Пароль");
    const describedBy = () =>
      document.getElementById(password.getAttribute("aria-describedby") ?? "")
        ?.textContent;
    expect(describedBy()).toBe("Щонайменше 8 символів.");

    typeInto("Пароль", "1234567");
    send(ua.Auth.signup.submit);

    await waitFor(() =>
      expect(describedBy()).toBe("Пароль має містити щонайменше 8 символів."),
    );
    expect(screen.queryByText("Щонайменше 8 символів.")).toBeNull();
  });

  it.each(forms)(
    "$name says so when the server cannot be reached, and can be sent again",
    async ({ form, typed, submit, action, failure }) => {
      action.mockRejectedValue(new TypeError("Failed to fetch"));
      render(page(form));
      for (const [label, value] of Object.entries(typed))
        typeInto(label, value);

      send(submit);

      expect(
        (await screen.findByText(failure)).closest('[role="alert"]'),
      ).toBeTruthy();
      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: submit })
          .disabled,
      ).toBe(false);
    },
  );
});

describe("the way back to the page that a guest came from", () => {
  const next = "/catalog?q=sofa";

  it("signing in takes it, past the form that is done with", async () => {
    actions.logIn.mockResolvedValue({
      ok: true,
      nextPath: "/ua/catalog?q=sofa",
    });
    render(page(<LoginForm next={next} />));
    expect(
      screen.getByRole("link", { name: "Забули пароль?" }).getAttribute("href"),
    ).toBe("/ua/forgot-password?next=%2Fcatalog%3Fq%3Dsofa");

    typeInto("Email", "anna@example.com");
    typeInto("Пароль", "Password123");
    send(ua.Auth.login.submit);

    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledExactlyOnceWith(
        "/ua/catalog?q=sofa",
      ),
    );
    expect(actions.logIn.mock.lastCall?.[0].next).toBe(next);
  });

  it("signing up passes it on to the form for the code", async () => {
    const codePage =
      "/ua/verify-email?email=anna%40example.com&next=%2Fpricing";
    actions.signUp.mockResolvedValue({ ok: true, nextPath: codePage });
    render(page(<SignupForm next="/pricing" />));

    typeInto(ua.Auth.signup.usernameLabel, "anna_studio");
    typeInto("Email", "anna@example.com");
    typeInto("Пароль", "Password123");
    send(ua.Auth.signup.submit);

    await waitFor(() =>
      expect(navigation.push).toHaveBeenCalledExactlyOnceWith(codePage),
    );
    expect(actions.signUp.mock.lastCall?.[0].next).toBe("/pricing");
  });
});

describe("a way on from an error", () => {
  it("leads from login to the code for an email that is not confirmed yet", async () => {
    actions.logIn.mockResolvedValue({ ok: false, error: "emailNotConfirmed" });
    render(page(<LoginForm next="/pricing" />));
    typeInto("Email", "anna@example.com");
    typeInto("Пароль", "Password123");
    send(ua.Auth.login.submit);

    const link = await screen.findByRole("link", {
      name: "Ввести код з листа",
    });
    expect(link.closest('[role="alert"]')?.textContent).toBe(
      "Підтвердіть email перед входом. Ввести код з листа",
    );
    expect(link.getAttribute("href")).toBe(
      "/ua/verify-email?email=anna%40example.com&from=login&next=%2Fpricing",
    );

    actions.logIn.mockResolvedValue({ ok: false, error: "invalidCredentials" });
    send(ua.Auth.login.submit);
    await screen.findByText("Невірний email або пароль.");
    expect(
      screen.queryByRole("link", { name: "Ввести код з листа" }),
    ).toBeNull();
  });

  it("leads from signup to login with the email that has an account", async () => {
    actions.signUp.mockResolvedValue({ ok: false, error: "alreadyRegistered" });
    render(page(<SignupForm next="/pricing" />));
    typeInto(ua.Auth.signup.usernameLabel, "anna_studio");
    typeInto("Email", "anna@example.com");
    typeInto("Пароль", "Password123");
    send(ua.Auth.signup.submit);

    const link = await screen.findByRole("link", { name: "Увійти з ним" });
    expect(link.getAttribute("href")).toBe(
      "/ua/login?email=anna%40example.com&next=%2Fpricing",
    );
  });

  it("leaves only the password to type when the email is known", async () => {
    render(page(<LoginForm email="anna@example.com" />));
    const password = screen.getByLabelText("Пароль");
    expect(document.activeElement).toBe(password);

    typeInto("Пароль", "Password123");
    send(ua.Auth.login.submit);
    await waitFor(() =>
      expect(actions.logIn).toHaveBeenCalledWith({
        email: "anna@example.com",
        password: "Password123",
        locale: "ua",
      }),
    );
  });
});

describe("the form for the code from the email", () => {
  it("does not stay busy when the server cannot be reached", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    actions.verifyCode.mockRejectedValue(new TypeError("Failed to fetch"));
    actions.sendCode.mockRejectedValue(new TypeError("Failed to fetch"));
    render(page(<VerifyEmailForm initialEmail="anna@example.com" />));

    fireEvent.change(screen.getByLabelText("Одноразовий код"), {
      target: { value: "123456" },
    });

    await screen.findByText("Не вдалося підтвердити код. Спробуйте ще раз.");
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Підтвердити код" })
        .disabled,
    ).toBe(false);

    act(() => vi.advanceTimersByTime(60_000));
    const again = screen.getByRole<HTMLButtonElement>("button", {
      name: "Надіслати код ще раз",
    });
    fireEvent.click(again);

    await waitFor(() => expect(toastError).toHaveBeenCalledOnce());
    expect(again.textContent).toBe("Надіслати код ще раз");
    expect(again.disabled).toBe(false);
  });
});
