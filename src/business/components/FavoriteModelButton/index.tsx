"use client";

import SignInLink from "@/src/business/components/SignInLink";
import { useFavoriteModel } from "@/src/business/hooks/useFavorites";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { CircleAlert, Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { type MouseEvent, useState } from "react";

type FavoriteModelButtonProps = {
  className?: string;
  modelId: string;
  /** Says what it does next to its heart. Then only the heart turns red. */
  showLabel?: boolean;
};

/** Until it is known who is here, it waits in its place. */
function FavoriteModelButton({
  className,
  modelId,
  showLabel = false,
}: FavoriteModelButtonProps) {
  const t = useTranslations("Catalog.resultsArea.modelCard");
  const feedback = useTranslations("Favorites");
  // Only a heart that was just switched on pops, not every one on the page.
  const [wasToggled, setWasToggled] = useState(false);
  const {
    isFavorite,
    isGuest,
    isPending,
    isReadError,
    readErrorCode,
    retry,
    toggle,
  } = useFavoriteModel(modelId);

  if (isGuest) {
    return (
      <Button
        asChild
        variant="outline"
        size={showLabel ? "default" : "icon"}
        className={className}
      >
        <SignInLink
          aria-label={feedback("needsSignIn", { action: t("favoriteButton") })}
        >
          <Heart className="size-5" aria-hidden />
          {showLabel && t("favoriteButton")}
        </SignInLink>
      </Button>
    );
  }

  const isOn = isFavorite && !isReadError;
  const isRed = isOn && !showLabel;
  const label = isReadError
    ? feedback("retryModel")
    : isFavorite
      ? t("removeFavoriteButton")
      : t("favoriteButton");

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isPending) return;
    if (isReadError) {
      void retry();
      return;
    }
    setWasToggled(true);
    toggle();
  };

  return (
    <Button
      aria-label={label}
      aria-pressed={isReadError ? undefined : isFavorite}
      aria-busy={isPending}
      // Unlike `disabled` it keeps the focus while a change is being saved.
      aria-disabled={isPending}
      title={isReadError ? feedback(`errors.${readErrorCode}`) : undefined}
      onClick={handleClick}
      variant={isRed ? "default" : "outline"}
      size={showLabel ? "default" : "icon"}
      className={className}
    >
      {isReadError ? (
        <CircleAlert className="text-destructive size-5" aria-hidden />
      ) : (
        <Heart
          className={cn(
            "size-5",
            isOn && "fill-current",
            isOn && !isRed && "text-primary",
            isOn &&
              wasToggled &&
              "ease-spring motion-safe:animate-in motion-safe:zoom-in-50 duration-500",
          )}
          aria-hidden
        />
      )}
      {showLabel && label}
    </Button>
  );
}

export default FavoriteModelButton;
