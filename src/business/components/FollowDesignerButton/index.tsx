"use client";

import { useFollowDesigner } from "@/src/business/hooks/useFavorites";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { CircleAlert, Heart, UserCheck, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";

type FollowDesignerButtonProps = {
  className?: string;
  designerId: string;
  /** By default the label shows where the container has room for it. */
  labelClassName?: string;
  /** Says what it does next to its icon. */
  showLabel?: boolean;
};

function FollowDesignerButton({
  className,
  designerId,
  labelClassName = "hidden @sm:inline",
  showLabel = false,
}: FollowDesignerButtonProps) {
  const t = useTranslations("Designers.card");
  const feedback = useTranslations("Favorites");
  const {
    isAuthenticated,
    isFollowing,
    isPending,
    isReadError,
    readErrorCode,
    retry,
    toggle,
  } = useFollowDesigner(designerId);

  if (!isAuthenticated && !isReadError) {
    return null;
  }

  const label = isReadError
    ? feedback("retryDesigner")
    : isFollowing
      ? t("unfollowButton")
      : t("followButton");

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isReadError) void retry();
    else toggle();
  };

  const PersonIcon = isFollowing ? UserCheck : UserPlus;

  return (
    <Button
      aria-label={label}
      aria-pressed={isReadError ? undefined : isFollowing}
      aria-busy={isPending}
      title={isReadError ? feedback(`errors.${readErrorCode}`) : undefined}
      disabled={isPending}
      onClick={handleClick}
      variant={showLabel ? "outline" : "ghost"}
      size={showLabel ? "sm" : "icon-sm"}
      className={cn(
        showLabel
          ? "min-w-11"
          : "rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white",
        !showLabel &&
          isFollowing &&
          "bg-primary text-primary-foreground hover:bg-primary/90",
        className,
      )}
    >
      {isReadError ? (
        <CircleAlert className="size-4" aria-hidden />
      ) : showLabel ? (
        <>
          <PersonIcon className="size-4" aria-hidden />
          <span className={labelClassName}>
            {isFollowing ? t("unfollow") : t("follow")}
          </span>
        </>
      ) : (
        <Heart
          className={cn("size-4", isFollowing && "fill-current")}
          aria-hidden
        />
      )}
    </Button>
  );
}

export default FollowDesignerButton;
