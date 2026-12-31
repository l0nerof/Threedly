import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { sidebarItems } from "@/src/business/constants/sidebarItems";
import type { HeaderProfile } from "@/src/business/hooks/useHeaderSession";
import { ariaCurrent } from "@/src/business/utils/ariaCurrent";
import { createClient } from "@/src/business/utils/supabase/client";
import { Link, usePathname } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { toast } from "sonner";

type AccountProps = {
  profile: HeaderProfile | null;
  onNavigate: () => void;
};

/** Who is signed in. It leads to the profile. */
export function AccountCard({ profile, onNavigate }: AccountProps) {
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

const rowStyle =
  "hover:bg-muted aria-[current]:bg-muted focus-visible:ring-ring/50 flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3 text-left text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-[3px] aria-disabled:opacity-50 [&_svg]:text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0";

/**
 * The sections of the profile and the way out. The overview is behind the card
 * above them.
 */
export function AccountLinks({
  profile,
  onNavigate,
  className,
}: AccountProps & { className?: string }) {
  const t = useTranslations("Profile.sidebar");
  const pathname = usePathname();
  const items = sidebarItems.filter(
    ({ key }) =>
      key !== "overview" && (key !== "uploads" || profile?.can_upload),
  );
  // Signing out would drop what is not saved there without a question.
  const isEditorOpen = pathname.startsWith("/profile/uploads/");

  return (
    <nav aria-label={t("label")}>
      <ul className={cn("flex flex-col", className)}>
        {items.map(({ href, icon: Icon, key }) => (
          <li key={key}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={ariaCurrent(pathname, href)}
              className={rowStyle}
            >
              <Icon aria-hidden />
              {t(`items.${key}`)}
            </Link>
          </li>
        ))}
        {!isEditorOpen && (
          <li>
            <SignOutButton onSignedOut={onNavigate} />
          </li>
        )}
      </ul>
    </nav>
  );
}

/**
 * A public page stays open for the guest who is left, a private one gives way
 * to the login.
 */
function SignOutButton({ onSignedOut }: { onSignedOut: () => void }) {
  const t = useTranslations("Header");
  const accountT = useTranslations("Profile.settings.account");
  const [isPending, startTransition] = useTransition();

  function signOut() {
    if (isPending) return;

    startTransition(async () => {
      const { error } = await createClient().auth.signOut();

      if (error) {
        toast.error(t("signOutError"));
        return;
      }
      onSignedOut();
    });
  }

  return (
    <button
      type="button"
      // Not `disabled`: the keyboard's focus would leave it.
      aria-disabled={isPending}
      onClick={signOut}
      className={cn(rowStyle, "cursor-pointer")}
    >
      <LogOutIcon aria-hidden />
      {accountT("signOut")}
    </button>
  );
}
