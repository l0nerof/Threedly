"use client";

import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import {
  PROFILE_UPDATED_EVENT,
  type ProfileUpdatedDetail,
} from "@/src/business/constants/profileEvents";
import { sidebarItems } from "@/src/business/constants/sidebarItems";
import type { HeaderProfile } from "@/src/business/hooks/useHeaderSession";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { createClient } from "@/src/business/utils/supabase/client";
import { Link, usePathname } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { useScrollToCurrent } from "@/src/shared/hooks/use-scroll-to-current";
import { cn } from "@/src/shared/utils/cn";
import { ArrowUpRight, LogOutIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "../../settings/actions";

type Member = { email: string; profile: HeaderProfile | null };

/** Nothing until the member is read, null when nobody is signed in. */
function useMember() {
  const [member, setMember] = useState<Member | null>();

  useEffect(() => {
    let isCancelled = false;

    const loadMember = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!isCancelled) setMember(null);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_path, can_upload, plan_key, username")
        .eq("id", user.id)
        .maybeSingle();

      if (!isCancelled) setMember({ email: user.email ?? "", profile });
    };

    void loadMember();

    const handleProfileUpdated = (event: Event) => {
      const { avatarPath, username } = (
        event as CustomEvent<ProfileUpdatedDetail>
      ).detail;

      setMember((current) =>
        current?.profile
          ? {
              ...current,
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
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, []);

  return member;
}

/** Who is signed in. */
function MemberCard({ member }: { member?: Member | null }) {
  const t = useTranslations("Profile");
  const profile = member?.profile;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <ProfileAvatar
        avatarPath={profile?.avatar_path}
        username={profile?.username}
        className="size-11"
        sizes="44px"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {member === undefined ? (
          <>
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-36" />
          </>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <p className="text-sm leading-snug font-semibold wrap-anywhere">
                {profile ? (
                  <Username username={profile.username} />
                ) : (
                  member?.email
                )}
              </p>
              {profile && <PlanBadge plan={profile.plan_key} />}
            </div>
            <p className="text-muted-foreground max-w-full truncate text-xs">
              {member?.email || t("emptyEmail")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/** A row of the panel, or a tab above the page where there is no room for it. */
const ITEM =
  "group/item focus-visible:ring-ring/50 text-muted-foreground hover:text-foreground flex h-11 items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:rounded-md focus-visible:ring-3 lg:hover:bg-accent/60 lg:h-9 lg:rounded-lg lg:px-2.5 lg:pointer-coarse:h-11";

type ProfileNavProps = {
  /** Whose public page there is to see. */
  author?: string;
};

function ProfileNav({ author }: ProfileNavProps) {
  const t = useTranslations("Profile.sidebar");
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  useScrollToCurrent(listRef, pathname);

  return (
    <nav aria-label={t("label")} className="lg:p-2">
      <ul
        ref={listRef}
        className="relative -mb-px flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] motion-safe:scroll-smooth lg:mb-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0"
      >
        {sidebarItems.map(({ href, icon: Icon, key }) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={
                // The overview's address begins all the others.
                href === "/profile" && pathname !== href
                  ? undefined
                  : ariaCurrent(pathname, href)
              }
              className={cn(
                ITEM,
                "aria-[current]:border-primary aria-[current]:text-foreground lg:aria-[current]:bg-accent border-b-2 border-transparent lg:border-b-0",
              )}
            >
              <Icon
                aria-hidden
                className="group-aria-[current]/item:text-primary size-4 shrink-0"
              />
              {t(`items.${key}`)}
            </Link>
          </li>
        ))}
        {author && (
          <li className="shrink-0">
            <Link href={`/designers/${author}`} className={ITEM}>
              <ArrowUpRight aria-hidden className="size-4 shrink-0" />
              {t("viewPublicProfile")}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

/** The member and the cabinet's sections. The editor has the page to itself. */
export function ProfileSidebar() {
  const t = useTranslations("Profile.settings.account");
  const locale = useLocale();
  const pathname = usePathname();
  const member = useMember();
  const profile = member?.profile;
  const signOutWithLocale = signOutAction.bind(null, locale);

  if (pathname.startsWith("/profile/uploads/")) {
    return null;
  }

  return (
    <div className="bg-surface border-b lg:sticky lg:top-14 lg:flex lg:h-[calc(100svh-3.5rem)] lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center gap-3 p-4 lg:border-b">
        <MemberCard member={member} />
        <form action={signOutWithLocale} className="lg:hidden">
          <Button
            type="submit"
            size="icon"
            variant="outline"
            aria-label={t("signOut")}
          >
            <LogOutIcon aria-hidden />
          </Button>
        </form>
      </div>
      <ProfileNav author={profile?.can_upload ? profile.username : undefined} />
      <form
        action={signOutWithLocale}
        className="mt-auto border-t p-2 max-lg:hidden"
      >
        <Button
          type="submit"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive h-9 w-full justify-start"
        >
          <LogOutIcon aria-hidden />
          {t("signOut")}
        </Button>
      </form>
    </div>
  );
}
