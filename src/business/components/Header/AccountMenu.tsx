import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { HeaderProfile } from "@/src/business/hooks/useHeaderSession";
import { usePathname } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/components/Popover";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AccountCard, AccountLinks } from "./AccountPanel";
import { Preferences } from "./Preferences";
import { QuotaMeter } from "./QuotaMeter";

/** Everything of the member's own behind their picture. */
export function AccountMenu({ profile }: { profile: HeaderProfile | null }) {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    // Modal: the press that closes it must not open a card behind it.
    <Popover open={isOpen} onOpenChange={setIsOpen} modal>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={t("account")}
          aria-current={pathname.startsWith("/profile") || undefined}
          className="aria-[current]:bg-muted px-1 xl:pr-2"
        >
          <ProfileAvatar
            avatarPath={profile?.avatar_path}
            username={profile?.username}
            className="size-8 rounded-md"
            iconClassName="size-4"
            sizes="32px"
          />
          {profile && (
            <span className="hidden items-center gap-2 xl:flex">
              <span className="max-w-40 truncate">{profile.username}</span>
              <PlanBadge
                plan={profile.plan_key}
                label={PLAN_LABELS[profile.plan_key]}
              />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={t("account")}
        // Below the bar, not over its edge.
        sideOffset={16}
        className="flex w-72 flex-col gap-2"
      >
        <AccountCard profile={profile} onNavigate={close} />
        <QuotaMeter onNavigate={close} />
        <AccountLinks profile={profile} onNavigate={close} />
        <div className="-mx-1.5 border-t px-1.5 pt-1.5">
          <Preferences />
        </div>
      </PopoverContent>
    </Popover>
  );
}
