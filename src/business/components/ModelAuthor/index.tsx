import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import type { Tables } from "@/src/business/types/database.generated";
import { Link } from "@/src/i18n/routing";
import type { ReactNode } from "react";

type ModelAuthorProps = {
  creator: Pick<Tables<"profiles">, "avatar_path" | "username">;
  caption: string;
  /** The designer's page. Without it the name is plain text. */
  href?: string;
  onNavigate?: () => void;
  action?: ReactNode;
};

/** Who made the model. */
function ModelAuthor({
  creator,
  caption,
  href,
  onNavigate,
  action,
}: ModelAuthorProps) {
  const identity = (
    <>
      <ProfileAvatar
        avatarPath={creator.avatar_path}
        username={creator.username}
        className="size-10"
        sizes="40px"
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium underline-offset-4 group-hover/author:underline">
          @{creator.username}
        </span>
        <span className="text-muted-foreground text-sm">{caption}</span>
      </span>
    </>
  );

  return (
    <div className="@container flex items-center gap-3 px-5 py-4 sm:px-6">
      {href ? (
        <Link
          href={href}
          onClick={onNavigate}
          className="group/author focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-3 pointer-coarse:min-h-11"
        >
          {identity}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{identity}</div>
      )}
      {action}
    </div>
  );
}

export default ModelAuthor;
