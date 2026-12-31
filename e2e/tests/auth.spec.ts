import { expect, test } from "../fixtures";
import { demoCredentials } from "../fixtures/model-publication";
import { isDemoSessionAvailable } from "../global-setup";

test.describe("login page", () => {
  test("renders the form", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.expectLoaded();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.signupLink).toBeVisible();
  });

  test("shows validation errors on empty submit", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.submitEmpty();
    await expect(loginPage.formAlerts).toHaveCount(2);
  });

  test("shows error for invalid email format", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.fillAndSubmit("not-an-email", "secret123");
    await expect(loginPage.emailInput).toHaveAttribute("aria-invalid", "true");
    await expect(loginPage.formAlerts).toHaveCount(1);
  });

  test("shows server error for wrong credentials", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.fillAndSubmit("wrong@example.com", "wrongpassword123");
    await expect(loginPage.formAlerts).toBeVisible({
      timeout: 20_000,
    });
  });

  test("toggles password visibility", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.passwordInput.fill("secret123");
    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");
    await loginPage.togglePasswordButton.click();
    await expect(loginPage.passwordInput).toHaveAttribute("type", "text");
    await loginPage.page
      .getByRole("button", { name: /приховати пароль/i })
      .click();
    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");
  });

  test("navigates to signup page at the first press, right from a field", async ({
    loginPage,
  }) => {
    await loginPage.open();
    await loginPage.emailInput.click();
    // As long as a person holds it: an error that comes meanwhile would move the link.
    await loginPage.signupLink.click({ delay: 100 });
    await loginPage.page.waitForURL("**/ua/signup", { timeout: 15_000 });
  });

  test("navigates to forgot-password page", async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.forgotPasswordLink.click();
    await loginPage.page.waitForURL("**/ua/forgot-password", {
      timeout: 15_000,
    });
  });
});

test.describe("the way back after signing in", () => {
  test.skip(!isDemoSessionAvailable(), "Demo user session is unavailable");

  test("a private page opens for the guest who was asked to sign in", async ({
    loginPage,
    page,
  }) => {
    await page.goto("/ua/profile/library?tab=favoriteModels");
    await loginPage.expectLoaded();
    await loginPage.fillAndSubmit(
      demoCredentials.email,
      demoCredentials.password,
    );
    await expect(page).toHaveURL(/\/ua\/profile\/library\?tab=favoriteModels$/);
  });

  test("the header leads back to the same list in the same language, and Back past the form", async ({
    enLoginPage,
    headerNav,
    page,
  }) => {
    await page.goto("/en/designers");
    await page.goto("/en/catalog?category=chairs");
    await headerNav.openLink("Login");
    await enLoginPage.expectLoaded();
    await enLoginPage.fillAndSubmit(
      demoCredentials.email,
      demoCredentials.password,
    );
    await expect(page).toHaveURL(/\/en\/catalog\?category=chairs$/);
    await headerNav.expectMember();

    await page.goBack();
    await expect(page).toHaveURL(/\/en\/catalog\?category=chairs$/);
  });
});

test.describe("signup page", () => {
  test("renders the form", async ({ signupPage }) => {
    await signupPage.open();
    await signupPage.expectLoaded();
    await expect(signupPage.usernameInput).toBeVisible();
    await expect(signupPage.emailInput).toBeVisible();
    await expect(signupPage.passwordInput).toBeVisible();
    await expect(signupPage.termsCheckbox).toBeVisible();
    await expect(signupPage.loginLink).toBeVisible();
  });

  test("shows validation errors on empty submit", async ({ signupPage }) => {
    await signupPage.open();
    await signupPage.submitEmpty();
    await expect(signupPage.formAlerts).toHaveCount(4);
  });

  test("shows error for invalid username format", async ({ signupPage }) => {
    await signupPage.open();
    await signupPage.usernameInput.fill("AB");
    await signupPage.submitButton.click();
    await expect(signupPage.usernameInput).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(signupPage.formAlerts.first()).toHaveText(
      "Username має містити 3–20 символів: малі латинські літери, цифри або підкреслення.",
    );
  });

  test("shows error for invalid email format", async ({ signupPage }) => {
    await signupPage.open();
    await signupPage.emailInput.fill("bad-email");
    await signupPage.submitButton.click();
    await expect(signupPage.emailInput).toHaveAttribute("aria-invalid", "true");
    await expect(signupPage.formAlerts.nth(1)).toHaveText(
      "Введіть коректний email.",
    );
  });

  test("navigates to login page", async ({ signupPage }) => {
    await signupPage.open();
    await signupPage.loginLink.click();
    await signupPage.page.waitForURL("**/ua/login", { timeout: 15_000 });
  });
});

test.describe("forgot-password page", () => {
  test("renders the form", async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.expectLoaded();
    await expect(forgotPasswordPage.emailInput).toBeVisible();
    await expect(forgotPasswordPage.backToLoginLink).toBeVisible();
  });

  test("shows error on empty submit", async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.submitButton.click();
    await expect(forgotPasswordPage.formAlerts).toHaveCount(1);
  });

  test("shows error for invalid email format", async ({
    forgotPasswordPage,
  }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.emailInput.fill("not-valid");
    await forgotPasswordPage.submitButton.click();
    await expect(forgotPasswordPage.emailInput).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(forgotPasswordPage.formAlerts).toHaveCount(1);
  });

  test("shows success message for valid email", async ({
    forgotPasswordPage,
  }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.emailInput.fill("any@example.com");
    await forgotPasswordPage.submitButton.click();
    await expect(forgotPasswordPage.emailInput).toHaveValue("", {
      timeout: 20_000,
    });
  });

  test("navigates back to login", async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();
    await forgotPasswordPage.backToLoginLink.click();
    await forgotPasswordPage.page.waitForURL("**/ua/login", {
      timeout: 15_000,
    });
  });
});
