"use client";

import { signupWithEmailPassword } from "@/src/app/[locale]/(auth)/signup/actions";
import ClayNote, { NOTE_LINK } from "@/src/business/components/ClayNote";
import { signupSchema } from "@/src/business/schemas/signup";
import type { SignupFormValues } from "@/src/business/types/signup";
import { authHref } from "@/src/business/utils/returnPath";
import { settleAction } from "@/src/business/utils/settleAction";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { Checkbox } from "@/src/shared/components/Checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/src/shared/components/Field";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import AuthField from "../AuthField";

type SignupFormProps = {
  /** The page to come back to. */
  next?: string | null;
};

function SignupForm({ next }: SignupFormProps) {
  const t = useTranslations("Auth.signup");
  const locale = useLocale();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [knownEmail, setKnownEmail] = useState<string | null>(null);
  const [usernameServerError, setUsernameServerError] = useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    // No empty default texts: they would wipe what was typed before the scripts came.
    defaultValues: { terms: false },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null);
    setKnownEmail(null);
    setUsernameServerError(null);
    const normalizedUsername = values.username.trim().toLowerCase();

    const result = await settleAction(
      signupWithEmailPassword({
        username: normalizedUsername,
        email: values.email,
        password: values.password,
        locale,
        next,
      }),
    );

    if (!result.ok) {
      if (
        result.error === "usernameTaken" ||
        result.error === "invalidUsername"
      ) {
        setUsernameServerError(resolveServerError(result.error));
        return;
      }

      if (result.error === "alreadyRegistered") setKnownEmail(values.email);
      setServerError(resolveServerError(result.error));
      return;
    }

    router.push(
      result.nextPath ??
        `/${locale}${authHref("/verify-email", { email: values.email, next })}`,
    );
    router.refresh();
  };

  const resolveServerError = (
    code?:
      | "alreadyRegistered"
      | "rateLimit"
      | "usernameTaken"
      | "invalidUsername"
      | "generic",
  ) => {
    const errorMessagesByCode = {
      alreadyRegistered: t("errors.alreadyRegistered"),
      rateLimit: t("errors.rateLimit"),
      usernameTaken: t("errors.usernameTaken"),
      invalidUsername: t("errors.usernameInvalid"),
      generic: t("errors.generic"),
    } as const;

    return (
      errorMessagesByCode[code ?? "generic"] ?? errorMessagesByCode.generic
    );
  };
  const resolveErrorMessage = (message?: string) => {
    switch (message) {
      case "errors.usernameRequired":
        return t("errors.usernameRequired");
      case "errors.usernameInvalid":
        return t("errors.usernameInvalid");
      case "errors.emailRequired":
        return t("errors.emailRequired");
      case "errors.emailInvalid":
        return t("errors.emailInvalid");
      case "errors.passwordMinLength":
        return t("errors.passwordMinLength");
      case "errors.termsRequired":
        return t("errors.termsRequired");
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
      <FieldGroup className="gap-5">
        <AuthField
          id="username"
          label={t("usernameLabel")}
          hint={t("usernameHint")}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={t("usernamePlaceholder")}
          error={
            resolveErrorMessage(errors.username?.message) ?? usernameServerError
          }
          {...register("username")}
        />
        <AuthField
          id="email"
          type="email"
          label={t("emailLabel")}
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          error={resolveErrorMessage(errors.email?.message)}
          {...register("email")}
        />
        <AuthField
          id="password"
          type="password"
          label={t("passwordLabel")}
          hint={t("passwordHint")}
          autoComplete="new-password"
          placeholder={t("passwordPlaceholder")}
          error={resolveErrorMessage(errors.password?.message)}
          {...register("password")}
        />

        <Field className="gap-1.5">
          <FieldLabel
            htmlFor="terms"
            className="min-h-11 items-center gap-3 text-base leading-snug font-normal has-data-[state=checked]:bg-transparent dark:has-data-[state=checked]:bg-transparent"
          >
            <Controller
              name="terms"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="terms"
                  checked={field.value}
                  aria-invalid={Boolean(errors.terms)}
                  aria-describedby={errors.terms && "terms-error"}
                  onCheckedChange={(value) => field.onChange(value === true)}
                />
              )}
            />
            <span>
              {t("termsPrefix")}{" "}
              <Link
                href="/terms"
                className="text-primary focus-visible:ring-ring/50 rounded-sm font-semibold underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-[3px]"
              >
                {t("termsLink")}
              </Link>
            </span>
          </FieldLabel>
          <FieldError id="terms-error">
            {resolveErrorMessage(errors.terms?.message)}
          </FieldError>
        </Field>
      </FieldGroup>

      {serverError && (
        <ClayNote tone="error">
          {serverError}{" "}
          {knownEmail && (
            <Link
              href={authHref("/login", { email: knownEmail, next })}
              className={NOTE_LINK}
            >
              {t("logInWithEmail")}
            </Link>
          )}
        </ClayNote>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {t("submit")}
      </Button>
    </form>
  );
}

export default SignupForm;
