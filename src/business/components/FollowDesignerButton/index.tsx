"use client";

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

function FollowDesignerButton({
  className,
  designerId,
  labelClassName = "hidden @sm:inline",
  size = "sm",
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

  const Icon = isReadError ? CircleAlert : isFollowing ? UserCheck : UserPlus;

  return (
    <Button
      aria-label={label}
      aria-pressed={isReadError ? undefined : isFollowing}
      aria-busy={isPending}
      title={isReadError ? feedback(`errors.${readErrorCode}`) : undefined}
      disabled={isPending}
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
