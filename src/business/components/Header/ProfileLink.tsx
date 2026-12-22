import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { HeaderProfile } from "@/src/business/hooks/useHeaderSession";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { Link, usePathname } from "@/src/i18n/routing";
import { useTranslations } from "next-intl";

type ProfileLinkProps = {
  profile: HeaderProfile | null;
};

/** The header's way to the profile: a picture, with the name on wide screens. */
export function ProfileLink({ profile }: ProfileLinkProps) {
  const t = useTranslations("Header");
  const pathname = usePathname();

  return (
    <Link
      href="/profile"
      aria-current={ariaCurrent(pathname, "/profile")}
      className="hover:bg-muted aria-[current]:bg-muted aria-[current]:inset-shadow-pressed focus-visible:ring-ring/50 flex h-11 items-center gap-2 rounded-full p-1 transition-colors duration-150 outline-none focus-visible:ring-[3px] xl:pr-2.5"
    >
      <ProfileAvatar
        avatarPath={profile?.avatar_path}
        username={profile?.username}
        className="size-9"
        iconClassName="size-5"
        sizes="36px"
      />
      <span className="sr-only">{t("profile")}</span>
      {profile && (
        <span className="hidden items-center gap-2 xl:flex">
          <span className="max-w-52 truncate font-medium">
            {profile.username}
          </span>
          <PlanBadge
            plan={profile.plan_key}
            label={PLAN_LABELS[profile.plan_key]}
          />
        </span>
      )}
    </Link>
  );
}

/** The same link in the mobile menu, as a card. */
export function ProfileCard({
  profile,
  onNavigate,
}: ProfileLinkProps & { onNavigate: () => void }) {
  const t = useTranslations("Header");
  const pathname = usePathname();

  return (
    <Link
      href="/profile"
      aria-current={ariaCurrent(pathname, "/profile")}
      onClick={onNavigate}
      className="bg-surface-elevated hover:border-foreground/25 aria-[current]:bg-muted aria-[current]:inset-shadow-pressed focus-visible:ring-ring/50 flex items-center gap-3 rounded-3xl border p-2.5 pr-4 transition-colors duration-150 outline-none focus-visible:ring-[3px]"
    >
      <ProfileAvatar
        avatarPath={profile?.avatar_path}
        username={profile?.username}
        className="size-14"
        iconClassName="size-6"
        sizes="56px"
      />
      <span className="flex min-w-0 flex-1 flex-col">
        {profile && (
          <span className="truncate font-semibold">{profile.username}</span>
        )}
        <span className="text-muted-foreground text-sm">{t("profile")}</span>
      </span>
      {profile && (
        <PlanBadge
          plan={profile.plan_key}
          label={PLAN_LABELS[profile.plan_key]}
        />
      )}
    </Link>
  );
}
