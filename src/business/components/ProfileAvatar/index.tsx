import { UserIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "../../../shared/utils/cn";
import { avatarInitials, avatarTone } from "../../utils/avatar";
import { resolveAvatarPublicUrl } from "../../utils/supabase/storage";

type ProfileAvatarProps = {
  alt?: string;
  avatarPath?: string | null;
  className?: string;
  iconClassName?: string;
  sizes?: string;
  /** Without a picture, its initials show on a clay of the user's own. */
  username?: string | null;
};

function ProfileAvatar({
  alt = "",
  avatarPath,
  className,
  iconClassName,
  sizes = "80px",
  username,
}: ProfileAvatarProps) {
  const avatarPublicUrl = resolveAvatarPublicUrl(avatarPath);
  const initials = avatarInitials(username ?? "");

  return (
    <div
      className={cn(
        "bg-muted text-muted-foreground rounded-blob @container relative flex size-20 shrink-0 items-center justify-center overflow-hidden",
        !avatarPublicUrl &&
          initials && [
            avatarTone(username ?? ""),
            "text-foreground inset-shadow-puff",
          ],
        className,
      )}
    >
      {avatarPublicUrl ? (
        <Image
          src={avatarPublicUrl}
          alt={alt}
          fill
          className="object-cover"
          sizes={sizes}
        />
      ) : initials ? (
        <span
          aria-hidden
          className="text-[40cqw] leading-none font-extrabold tracking-tight"
        >
          {initials}
        </span>
      ) : (
        <UserIcon className={cn("size-8", iconClassName)} />
      )}
    </div>
  );
}

export { ProfileAvatar };
