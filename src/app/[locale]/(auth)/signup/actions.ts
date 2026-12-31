"use server";

import { isLocaleCode } from "@/src/business/utils/isLocaleCode";
import { authHref, readReturnPath } from "@/src/business/utils/returnPath";
import { createClient } from "@/src/business/utils/supabase/server";
import { headers } from "next/headers";

type SignupActionInput = {
  username: string;
  email: string;
  password: string;
  locale: string;
  next?: string | null;
};

type ActionResult = {
  ok: boolean;
  error?:
    | "alreadyRegistered"
    | "rateLimit"
    | "usernameTaken"
    | "invalidUsername"
    | "generic";
  nextPath?: string;
};

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const resolveOrigin = async () => {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");

  if (origin) {
    return origin;
  }

  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";

  return host ? `${protocol}://${host}` : null;
};

export async function signupWithEmailPassword({
  username,
  email,
  password,
  locale,
  next,
}: SignupActionInput): Promise<ActionResult> {
  if (!isLocaleCode(locale)) {
    return { ok: false, error: "generic" };
  }

  const normalizedUsername = username.trim().toLowerCase();
  if (!USERNAME_REGEX.test(normalizedUsername)) {
    return { ok: false, error: "invalidUsername" };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const supabase = await createClient();
  const origin = await resolveOrigin();
  const emailRedirectTo = origin
    ? `${origin}/${locale}/verify-email?email=${encodeURIComponent(normalizedEmail)}`
    : undefined;
  const { data: usernameAvailable, error: usernameAvailabilityError } =
    await supabase.rpc("is_username_available", { u: normalizedUsername });

  if (usernameAvailabilityError) {
    return { ok: false, error: "generic" };
  }

  if (usernameAvailable !== true) {
    return { ok: false, error: "usernameTaken" };
  }

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo,
      data: {
        username: normalizedUsername,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return { ok: false, error: "alreadyRegistered" };
    }

    if (error.message.toLowerCase().includes("rate limit")) {
      return { ok: false, error: "rateLimit" };
    }

    if (
      error.message.toLowerCase().includes("profiles_username_key") ||
      (error.message.toLowerCase().includes("duplicate key value") &&
        error.message.toLowerCase().includes("username"))
    ) {
      return { ok: false, error: "usernameTaken" };
    }

    return { ok: false, error: "generic" };
  }

  // Supabase can obfuscate duplicate signup attempts by returning user
  // with an empty identities array instead of explicit error.
  if (
    data?.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return { ok: false, error: "alreadyRegistered" };
  }

  return {
    ok: true,
    nextPath: `/${locale}${authHref("/verify-email", { email: normalizedEmail, next: readReturnPath(next) })}`,
  };
}
