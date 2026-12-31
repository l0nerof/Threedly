"use client";

import {
  PROFILE_UPDATED_EVENT,
  type ProfileUpdatedDetail,
} from "@/src/business/constants/profileEvents";
import type { Tables } from "@/src/business/types/database.generated";
import { createClient } from "@/src/business/utils/supabase/client";
import { useEffect, useState } from "react";

export type HeaderProfile = Pick<
  Tables<"profiles">,
  "avatar_path" | "can_upload" | "plan_key" | "username"
>;

/** A member's `profile` is null when it could not be read. */
export type HeaderSession =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "member"; profile: HeaderProfile | null };

export function useHeaderSession(): HeaderSession {
  const [session, setSession] = useState<HeaderSession>({ status: "loading" });

  useEffect(() => {
    const supabase = createClient();
    let isCancelled = false;
    let shownUserId: string | null | undefined;

    // getUser() and the auth events mostly report the same user, so a profile
    // is read once per user.
    const showUser = async (userId: string | null) => {
      if (isCancelled || userId === shownUserId) return;
      shownUserId = userId;

      if (!userId) {
        setSession({ status: "guest" });
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("avatar_path, can_upload, plan_key, username")
        .eq("id", userId)
        .maybeSingle();

      // The user may have signed out while the profile was loading.
      if (!isCancelled && userId === shownUserId) {
        setSession({ status: "member", profile: data });
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, authSession) => {
      void showUser(authSession?.user.id ?? null);
    });

    void supabase.auth
      .getUser()
      .then(({ data }) => showUser(data.user?.id ?? null));

    const handleProfileUpdated = (event: Event) => {
      const { avatarPath, username } = (
        event as CustomEvent<ProfileUpdatedDetail>
      ).detail;

      setSession((current) =>
        current.status === "member" && current.profile
          ? {
              status: "member",
              profile: {
                ...current.profile,
                ...(avatarPath !== undefined && { avatar_path: avatarPath }),
                ...(username !== undefined && { username }),
              },
            }
          : current,
      );
    };
    window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);

    return () => {
      isCancelled = true;
      subscription.unsubscribe();
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, []);

  return session;
}
