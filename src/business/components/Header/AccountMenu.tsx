import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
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
          size="icon"
          aria-label={t("account")}
          aria-current={pathname.startsWith("/profile") || undefined}
          className="aria-[current]:bg-muted aria-[current]:inset-shadow-pressed"
        >
          <ProfileAvatar
            avatarPath={profile?.avatar_path}
            username={profile?.username}
            className="size-9"
            iconClassName="size-5"
            sizes="36px"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={t("account")}
        // Below the bar, not over its edge.
        sideOffset={16}
        className="flex flex-col gap-2.5"
      >
        <AccountCard profile={profile} onNavigate={close} />
        <QuotaMeter onNavigate={close} />
        <AccountLinks profile={profile} onNavigate={close} />
        <div className="border-t pt-2.5">
          <Preferences />
        </div>
      </PopoverContent>
    </Popover>
  );
}
