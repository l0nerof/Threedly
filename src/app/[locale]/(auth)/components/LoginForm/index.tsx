"use client";

import { loginWithEmailPassword } from "@/src/app/[locale]/(auth)/login/actions";
import ClayNote, { NOTE_LINK } from "@/src/business/components/ClayNote";
import { loginSchema } from "@/src/business/schemas/login";
import type { LoginFormValues } from "@/src/business/types/login";
import { authHref } from "@/src/business/utils/returnPath";
import { settleAction } from "@/src/business/utils/settleAction";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { FieldGroup } from "@/src/shared/components/Field";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import AuthField from "../AuthField";

type ServerError = "invalidCredentials" | "emailNotConfirmed" | "generic";

type LoginFormProps = {
  /** Known already, so only the password is left to type. */
  email?: string;
  /** The page to come back to. */
  next?: string | null;
  successMessage?: string;
};

function LoginForm({ email, next, successMessage }: LoginFormProps) {
  const t = useTranslations("Auth.login");
  const locale = useLocale();
  const router = useRouter();
  const [failure, setFailure] = useState<{
    email: string;
    error: ServerError;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    // No empty default texts: they would wipe what was typed before the scripts came.
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFailure(null);

    const result = await settleAction(
      loginWithEmailPassword({
        email: values.email,
        password: values.password,
        locale,
        next,
      }),
    );

    if (!result.ok) {
      setFailure({ email: values.email, error: result.error ?? "generic" });
      return;
    }

    // Back then leads past the form that is done with.
    router.replace(result.nextPath ?? `/${locale}`);
    router.refresh();
  };

  const resolveErrorMessage = (message?: string) => {
    switch (message) {
      case "errors.emailRequired":
        return t("errors.emailRequired");
      case "errors.emailInvalid":
        return t("errors.emailInvalid");
      case "errors.passwordMinLength":
        return t("errors.passwordMinLength");
      default:
        return message;
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      {successMessage && <ClayNote tone="success">{successMessage}</ClayNote>}
      <FieldGroup className="gap-5">
        <AuthField
          id="email"
          type="email"
          label={t("emailLabel")}
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          defaultValue={email}
          error={resolveErrorMessage(errors.email?.message)}
          {...register("email")}
        />
        <AuthField
          id="password"
          type="password"
          label={t("passwordLabel")}
          autoComplete="current-password"
          placeholder={t("passwordPlaceholder")}
          autoFocus={Boolean(email)}
          error={resolveErrorMessage(errors.password?.message)}
          {...register("password")}
        />
      </FieldGroup>
      {failure && (
        <ClayNote tone="error">
          {t(`errors.${failure.error}`)}{" "}
          {failure.error === "emailNotConfirmed" && (
            <Link
              href={authHref("/verify-email", {
                email: failure.email,
                from: "login",
                next,
              })}
              className={NOTE_LINK}
            >
              {t("enterCode")}
            </Link>
          )}
        </ClayNote>
      )}
      <div className="flex flex-col items-center gap-2">
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {t("submit")}
        </Button>
        <Button asChild variant="link" className="font-semibold">
          <Link href={authHref("/forgot-password", { next })}>
            {t("forgotPassword")}
          </Link>
        </Button>
      </div>
    </form>
  );
}

export default LoginForm;
