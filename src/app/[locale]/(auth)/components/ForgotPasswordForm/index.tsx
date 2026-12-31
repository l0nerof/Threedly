"use client";

import { sendPasswordResetEmail } from "@/src/app/[locale]/(auth)/forgot-password/actions";
import ClayNote from "@/src/business/components/ClayNote";
import { forgotPasswordSchema } from "@/src/business/schemas/forgotPassword";
import type { ForgotPasswordFormValues } from "@/src/business/types/forgotPassword";
import { settleAction } from "@/src/business/utils/settleAction";
import { Button } from "@/src/shared/components/Button";
import { FieldGroup } from "@/src/shared/components/Field";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import AuthField from "../AuthField";

function ForgotPasswordForm() {
  const t = useTranslations("Auth.forgotPassword");
  const locale = useLocale();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ForgotPasswordFormValues>({
    // No empty default texts: they would wipe what was typed before the scripts came.
    resolver: zodResolver(forgotPasswordSchema),
  });

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resolveServerError = (
    code?: "emailRequired" | "rateLimit" | "generic",
  ) => {
    const errorMessagesByCode = {
      emailRequired: t("errors.emailRequired"),
      rateLimit: t("errors.rateLimit"),
      generic: t("errors.generic"),
    } as const;

    return (
      errorMessagesByCode[code ?? "generic"] ?? errorMessagesByCode.generic
    );
  };

  const resolveErrorMessage = (message?: string) => {
    switch (message) {
      case "errors.emailRequired":
        return t("errors.emailRequired");
      case "errors.emailInvalid":
        return t("errors.emailInvalid");
      default:
        return message;
    }
  };

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    setSuccessMessage(null);

    const result = await settleAction(
      sendPasswordResetEmail({ email: values.email, locale }),
    );

    if (!result.ok) {
      setServerError(resolveServerError(result.error));
      return;
    }

    reset({ email: "" });
    setSuccessMessage(t("success"));
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      {successMessage && <ClayNote tone="success">{successMessage}</ClayNote>}
      <FieldGroup>
        <AuthField
          id="email"
          type="email"
          label={t("emailLabel")}
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          error={resolveErrorMessage(errors.email?.message)}
          {...register("email")}
        />
      </FieldGroup>

      {serverError && <ClayNote tone="error">{serverError}</ClayNote>}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}

export default ForgotPasswordForm;
