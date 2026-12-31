"use client";

import SignInLink from "@/src/business/components/SignInLink";
import { useFollowDesigner } from "@/src/business/hooks/useFavorites";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { CircleAlert, UserCheck, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentProps, MouseEvent } from "react";

type FollowDesignerButtonProps = {
  className?: string;
  designerId: string;
  /** By default the label shows where the container has room for it. */
  labelClassName?: string;
  size?: ComponentProps<typeof Button>["size"];
};

/** Until it is known who is here, it waits in its place. */
function FollowDesignerButton({
  className,
  designerId,
  labelClassName = "hidden @sm:inline",
  size = "sm",
}: FollowDesignerButtonProps) {
  const t = useTranslations("Designers.card");
  const feedback = useTranslations("Favorites");
  const {
    isFollowing,
    isGuest,
    isPending,
    isReadError,
    isSelf,
    readErrorCode,
    retry,
    toggle,
  } = useFollowDesigner(designerId);

  if (isSelf) return null;

  if (isGuest) {
    return (
      <Button
        asChild
        variant="outline"
        size={size}
        className={cn("min-w-11", className)}
      >
        <SignInLink
          aria-label={feedback("needsSignIn", { action: t("followButton") })}
        >
          <UserPlus className="size-4" aria-hidden />
          <span className={labelClassName}>{t("follow")}</span>
        </SignInLink>
      </Button>
    );
  }

  const label = isReadError
    ? feedback("retryDesigner")
    : isFollowing
      ? t("unfollowButton")
      : t("followButton");

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isPending) return;
    if (isReadError) void retry();
    else toggle();
  };

  const Icon = isReadError ? CircleAlert : isFollowing ? UserCheck : UserPlus;

  return (
    <Button
      aria-label={label}
      aria-pressed={isReadError ? undefined : isFollowing}
      aria-busy={isPending}
      // Unlike `disabled` it keeps the focus while a change is being saved.
      aria-disabled={isPending}
      title={isReadError ? feedback(`errors.${readErrorCode}`) : undefined}
      onClick={handleClick}
      variant="outline"
      size={size}
      className={cn("min-w-11", className)}
    >
      <Icon className="size-4" aria-hidden />
      {!isReadError && (
        <span className={labelClassName}>
          {isFollowing ? t("unfollow") : t("follow")}
        </span>
      )}
    </Button>
  );
}

export default FollowDesignerButton;
