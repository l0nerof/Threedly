"use client";

import ClayNote from "@/src/business/components/ClayNote";
import { resetPasswordSchema } from "@/src/business/schemas/resetPassword";
import type { ResetPasswordFormValues } from "@/src/business/types/resetPassword";
import { createClient } from "@/src/business/utils/supabase/client";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { FieldGroup } from "@/src/shared/components/Field";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import AuthField from "../AuthField";

type RecoveryState = "loading" | "ready" | "invalid";

const defaultValues: ResetPasswordFormValues = {
  password: "",
  confirmPassword: "",
};

function ResetPasswordForm() {
  const t = useTranslations("Auth.resetPassword");
  const locale = useLocale();
  const router = useRouter();
  const [recoveryState, setRecoveryState] = useState<RecoveryState>("loading");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues,
  });

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    const syncRecoveryState = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) {
        return;
      }

      setRecoveryState(session ? "ready" : "invalid");
    };

    void syncRecoveryState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) {
        return;
      }

      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setRecoveryState(session ? "ready" : "invalid");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const resolveServerError = (message?: string) => {
    if (!message) {
      return t("errors.generic");
    }

    const normalizedMessage = message.toLowerCase();

    if (
      normalizedMessage.includes("same password") ||
      normalizedMessage.includes("should be different") ||
      normalizedMessage.includes("new password should be different")
    ) {
      return t("errors.samePassword");
    }

    return t("errors.generic");
  };

  const resolveErrorMessage = (message?: string) => {
    switch (message) {
      case "errors.passwordMinLength":
        return t("errors.passwordMinLength");
      case "errors.confirmPasswordRequired":
        return t("errors.confirmPasswordRequired");
      case "errors.passwordMismatch":
        return t("errors.passwordMismatch");
      default:
        return message;
    }
  };

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (recoveryState !== "ready") {
      setServerError(t("errors.invalidRecoveryState"));
      return;
    }

    setServerError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password: values.password,
    });

    if (error) {
      setServerError(resolveServerError(error.message));
      return;
    }

    await supabase.auth.signOut();
    reset(defaultValues);
    router.push(`/${locale}/login?reset=success`);
    router.refresh();
  };

  if (recoveryState === "loading") {
    return (
      <p role="status" className="text-muted-foreground">
        {t("checking")}
      </p>
    );
  }

  if (recoveryState === "invalid") {
    return (
      <div className="flex flex-col gap-6">
        <ClayNote tone="error">{t("errors.invalidRecoveryState")}</ClayNote>
        <Button asChild size="lg">
          <Link href="/forgot-password">{t("requestNewLink")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      <FieldGroup className="gap-5">
        <AuthField
          id="password"
          type="password"
          label={t("passwordLabel")}
          autoComplete="new-password"
          placeholder={t("passwordPlaceholder")}
          error={resolveErrorMessage(errors.password?.message)}
          {...register("password")}
        />
        <AuthField
          id="confirmPassword"
          type="password"
          label={t("confirmPasswordLabel")}
          autoComplete="new-password"
          placeholder={t("confirmPasswordPlaceholder")}
          error={resolveErrorMessage(errors.confirmPassword?.message)}
          {...register("confirmPassword")}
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

export default ResetPasswordForm;
