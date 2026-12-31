"use client";

import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { CLAY_TONES } from "@/src/business/constants/clay";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import {
  PROFILE_UPDATED_EVENT,
  type ProfileUpdatedDetail,
} from "@/src/business/constants/profileEvents";
import { sidebarItems } from "@/src/business/constants/sidebarItems";
import type { HeaderProfile } from "@/src/business/hooks/useHeaderSession";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { pickClay } from "@/src/business/utils/pickClay";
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

/** Who is signed in, on a slab of their own clay. */
function MemberCard({ member }: { member?: Member | null }) {
  const t = useTranslations("Profile");
  const profile = member?.profile;

  return (
    <div
      className={cn(
        "inset-shadow-puff relative isolate flex min-h-29 items-center gap-4 overflow-hidden rounded-4xl border py-4 pr-16 pl-4 shadow-sm lg:min-h-64 lg:flex-col lg:justify-center lg:px-5 lg:py-6 lg:text-center",
        profile ? pickClay(CLAY_TONES, profile.username) : "bg-surface",
      )}
    >
      <div
        aria-hidden
        className="from-surface-elevated/80 motion-safe:animate-clay-light dark:from-foreground/20 absolute -inset-y-1/3 -left-16 -z-10 aspect-square bg-radial-[closest-side] to-transparent"
      />
      <ProfileAvatar
        avatarPath={profile?.avatar_path}
        username={profile?.username}
        className="bg-surface/75 motion-safe:animate-clay-breathe size-16 shadow-md lg:size-24"
        sizes="(min-width: 1024px) 96px, 64px"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:w-full lg:items-center">
        {member === undefined ? (
          <>
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-5 w-36" />
          </>
        ) : (
          <>
            <p className="text-lg leading-tight font-extrabold tracking-tight wrap-anywhere lg:text-xl">
              {profile ? (
                <Username username={profile.username} />
              ) : (
                member?.email
              )}
            </p>
            <p className="max-w-full truncate text-sm">
              {member?.email || t("emptyEmail")}
            </p>
            {profile?.can_upload && (
              <Link
                href={`/designers/${profile.username}`}
                className="focus-visible:ring-ring/50 -mx-2 -mb-2 flex min-h-11 w-fit items-center gap-1 rounded-full px-2 text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] lg:mb-0"
              >
                {t("sidebar.viewPublicProfile")}
                <ArrowUpRight aria-hidden className="size-4" />
              </Link>
            )}
          </>
        )}
      </div>
      {profile && (
        <PlanBadge
          plan={profile.plan_key}
          label={PLAN_LABELS[profile.plan_key]}
          isSticker
          className="absolute top-4 right-4 max-lg:hidden"
        />
      )}
    </div>
  );
}

function ProfileNav() {
  const t = useTranslations("Profile.sidebar");
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  useScrollToCurrent(listRef, pathname);

  return (
    <nav aria-label={t("label")} className="-mx-4 lg:mx-0">
      <ul
        ref={listRef}
        className="relative -my-1.5 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] motion-safe:scroll-smooth lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
      >
        {sidebarItems.map(({ href, icon: Icon, key, tone }) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={
                // The overview's address begins all the others.
                href === "/profile" && pathname !== href
                  ? undefined
                  : ariaCurrent(pathname, href)
              }
              className="group/item bg-surface inset-shadow-puff hover:border-foreground/25 focus-visible:ring-ring/50 ease-spring aria-[current]:bg-foreground aria-[current]:text-background aria-[current]:border-foreground lg:hover:bg-muted lg:aria-[current]:hover:bg-foreground flex h-12 items-center gap-2.5 rounded-full border pr-4.5 pl-2 font-semibold whitespace-nowrap shadow-xs transition-[scale,box-shadow,background-color,border-color,color] duration-300 outline-none focus-visible:ring-[3px] active:duration-100 active:ease-out aria-[current]:shadow-none aria-[current]:inset-shadow-none motion-safe:active:scale-96 lg:border-transparent lg:bg-transparent lg:shadow-none lg:inset-shadow-none"
            >
              <span
                aria-hidden
                className={cn(
                  "rounded-blob text-foreground inset-shadow-puff ease-spring grid size-8 shrink-0 place-items-center transition-[rotate] duration-500 motion-safe:group-hover/item:rotate-12",
                  tone,
                )}
              >
                <Icon className="size-4" />
              </span>
              {t(`items.${key}`)}
            </Link>
          </li>
        ))}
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
  const signOutWithLocale = signOutAction.bind(null, locale);

  if (pathname.startsWith("/profile/uploads/")) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:w-64 lg:shrink-0 lg:gap-5">
      <div className="relative">
        <MemberCard member={member} />
        <form
          action={signOutWithLocale}
          className="absolute top-1/2 right-4 -translate-y-1/2 lg:hidden"
        >
          <Button
            type="submit"
            size="icon"
            variant="outline"
            aria-label={t("signOut")}
          >
            <LogOutIcon aria-hidden className="size-5" />
          </Button>
        </form>
      </div>
      <ProfileNav />
      <form action={signOutWithLocale} className="border-t pt-4 max-lg:hidden">
        <Button
          type="submit"
          variant="ghost"
          className="text-destructive hover:text-destructive w-full justify-start has-[>svg]:pl-4"
        >
          <LogOutIcon aria-hidden />
          {t("signOut")}
        </Button>
      </form>
    </div>
  );
}
