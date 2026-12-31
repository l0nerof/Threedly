"use client";

import { settleAction } from "@/src/business/utils/settleAction";
import { Button } from "@/src/shared/components/Button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/src/shared/components/Field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/src/shared/components/InputOTP";
import { cn } from "@/src/shared/utils/cn";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { resendEmailOtp, verifyEmailOtp } from "../../verify-email/actions";

const RESEND_COOLDOWN_SECONDS = 60;
const OTP_LENGTH = 6;

type VerifyEmailFormProps = {
  initialEmail: string;
  /** A new code can be asked for at once by those who were not sent one just now. */
  isCodeSent?: boolean;
  /** The page to come back to. */
  next?: string | null;
};

function VerifyEmailForm({
  initialEmail,
  isCodeSent = true,
  next,
}: VerifyEmailFormProps) {
  const t = useTranslations("Auth.verifyEmail");
  const locale = useLocale();
  const router = useRouter();

  const otpRef = useRef<HTMLInputElement>(null);
  const [email] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState(
    isCodeSent ? RESEND_COOLDOWN_SECONDS : 0,
  );
  const [cooldownEndsAt, setCooldownEndsAt] = useState(
    () => Date.now() + cooldownSecondsLeft * 1000,
  );

  useEffect(() => {
    const updateRemaining = () => {
      const secondsLeft = Math.max(
        0,
        Math.ceil((cooldownEndsAt - Date.now()) / 1000),
      );
      setCooldownSecondsLeft(secondsLeft);
      if (secondsLeft === 0) window.clearInterval(timerId);
    };

    const timerId = window.setInterval(updateRemaining, 1000);
    window.addEventListener("focus", updateRemaining);
    document.addEventListener("visibilitychange", updateRemaining);

    return () => {
      window.clearInterval(timerId);
      window.removeEventListener("focus", updateRemaining);
      document.removeEventListener("visibilitychange", updateRemaining);
    };
  }, [cooldownEndsAt]);

  const canResend = cooldownSecondsLeft === 0;
  const hasEmail = Boolean(email.trim());
  const isVerifyDisabled =
    isVerifying || otp.length !== OTP_LENGTH || !hasEmail;

  const resolveServerError = (
    code?:
      | "requiredFields"
      | "emailRequired"
      | "invalidCode"
      | "codeExpired"
      | "rateLimit"
      | "generic",
  ) => {
    const errorMessagesByCode = {
      requiredFields: t("errors.requiredFields"),
      emailRequired: t("errors.emailRequired"),
      invalidCode: t("errors.invalidCode"),
      codeExpired: t("errors.codeExpired"),
      rateLimit: t("errors.rateLimit"),
      generic: t("errors.generic"),
    } as const;

    return (
      errorMessagesByCode[code ?? "generic"] ?? errorMessagesByCode.generic
    );
  };

  const resendLabel = useMemo(() => {
    if (canResend) {
      return t("resend");
    }

    return t("resendCountdown", { seconds: cooldownSecondsLeft });
  }, [canResend, cooldownSecondsLeft, t]);

  const verify = async (token: string) => {
    if (isVerifying) return;

    setErrorMessage(null);

    if (!hasEmail) {
      setErrorMessage(t("errors.missingEmailContext"));
      return;
    }

    setIsVerifying(true);

    const result = await settleAction(
      verifyEmailOtp({ email, token, locale, next }),
    );

    setIsVerifying(false);

    if (!result.ok) {
      setErrorMessage(resolveServerError(result.error));
      return;
    }

    router.replace(result.nextPath ?? `/${locale}`);
    router.refresh();
  };

  const onResendClick = async () => {
    if (!canResend) {
      return;
    }

    setErrorMessage(null);

    if (!hasEmail) {
      toast.error(t("errors.missingEmailContext"));
      return;
    }

    setIsResending(true);

    const result = await settleAction(resendEmailOtp({ email, locale }));

    setIsResending(false);

    if (!result.ok) {
      toast.error(resolveServerError(result.error));
      return;
    }

    setCooldownEndsAt(Date.now() + RESEND_COOLDOWN_SECONDS * 1000);
    setCooldownSecondsLeft(RESEND_COOLDOWN_SECONDS);
    // The old code does not work any more.
    setOtp("");
    otpRef.current?.focus();
    toast.success(t("resentSuccess"));
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void verify(otp);
      }}
      className="flex flex-col gap-6"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="verify-otp" className="text-base">
            {t("otpLabel")}
          </FieldLabel>
          <FieldContent>
            <InputOTP
              ref={otpRef}
              id="verify-otp"
              value={otp}
              onChange={setOtp}
              onComplete={verify}
              autoFocus={hasEmail}
              maxLength={OTP_LENGTH}
              pattern={REGEXP_ONLY_DIGITS}
              autoComplete="one-time-code"
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={
                errorMessage
                  ? "verify-otp-hint verify-otp-error"
                  : "verify-otp-hint"
              }
            >
              <InputOTPGroup className="w-full">
                {Array.from({ length: OTP_LENGTH }, (_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={cn(errorMessage && "border-destructive")}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p id="verify-otp-hint" className="text-muted-foreground text-sm">
              {t("otpHint")}
            </p>
            <FieldError id="verify-otp-error">{errorMessage}</FieldError>
          </FieldContent>
        </Field>
      </FieldGroup>

      <div className="flex flex-col gap-3">
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isVerifyDisabled}
        >
          {isVerifying ? t("verifying") : t("submit")}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full tabular-nums"
          disabled={!canResend || isResending || !hasEmail}
          onClick={onResendClick}
        >
          {isResending ? t("resending") : resendLabel}
        </Button>
      </div>
    </form>
  );
}

export default VerifyEmailForm;
