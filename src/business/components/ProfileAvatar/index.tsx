import { UserIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "../../../shared/utils/cn";
import { avatarInitials } from "../../utils/avatar";
import { resolveAvatarPublicUrl } from "../../utils/supabase/storage";

type ProfileAvatarProps = {
  alt?: string;
  avatarPath?: string | null;
  className?: string;
  iconClassName?: string;
  sizes?: string;
  /** Without a picture, its initials show. */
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
        "bg-stage text-muted-foreground @container relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border",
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
          className="font-mono text-[34cqw] leading-none font-medium"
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
