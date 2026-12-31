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
        className="size-12"
        sizes="48px"
      />
      <span className="flex min-w-0 flex-col">
        <span className="decoration-primary truncate font-semibold decoration-2 underline-offset-4 group-hover/author:underline">
          @{creator.username}
        </span>
        <span className="text-muted-foreground text-sm">{caption}</span>
      </span>
    </>
  );

  return (
    <div className="bg-surface inset-shadow-puff @container flex items-center gap-3 rounded-3xl border p-2.5 pr-3 shadow-xs">
      {href ? (
        <Link
          href={href}
          onClick={onNavigate}
          className="group/author focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-2xl outline-none focus-visible:ring-[3px]"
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
