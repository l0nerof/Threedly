import CoverThumb from "@/src/business/components/CoverThumb";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import type { LocaleCode } from "@/src/business/constants/localization";
import { useFavoritesUser } from "@/src/business/hooks/useFavoritesSession";
import { savedModelsOptions } from "@/src/business/queries/favorites";
import type { FoundModel } from "@/src/business/types/search";
import { localizedName } from "@/src/business/utils/categories";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/components/Popover";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { cn } from "@/src/shared/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { HeartIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";

const MOST_COUNTED = 99;

type SavedListProps = {
  models: FoundModel[];
  onLeave: () => void;
};

/**
 * Keeps the models that it opened with: one that is taken out stays in its
 * place, so that the same heart can put it back.
 */
function SavedList({ models, onLeave }: SavedListProps) {
  const locale = useLocale() as LocaleCode;
  const [shown] = useState(models);

  return (
    <ul className="flex flex-col">
      {shown.map((model) => (
        <li key={model.id} className="flex items-center gap-2">
          <Link
            href={`/catalog/${model.slug}`}
            onClick={onLeave}
            className="hover:bg-muted focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-1.5 transition-colors duration-150 outline-none focus-visible:ring-[3px]"
          >
            <CoverThumb src={model.cover_image_path} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold">
                {localizedModelText(model, locale).title}
              </span>
              {model.category && (
                <span className="text-muted-foreground truncate text-sm">
                  {localizedName(model.category, locale)}
                </span>
              )}
            </span>
          </Link>
          <FavoriteModelButton
            modelId={model.id}
            className="size-9 pointer-coarse:size-11"
          />
        </li>
      ))}
    </ul>
  );
}

/** What the member has saved last, one press away from every page. */
export function FavoritesMenu({ className }: { className?: string }) {
  const t = useTranslations("Favorites.menu");
  const libraryT = useTranslations("Profile.library");
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { data: userId } = useFavoritesUser();
  const { data, isError, isFetching, refetch } = useQuery(
    savedModelsOptions(userId),
  );
  const count = data?.count ?? 0;
  const close = () => setIsOpen(false);

  return (
    // Modal: the press that closes it must not open a card behind it.
    <Popover open={isOpen} onOpenChange={setIsOpen} modal>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={count > 0 ? t("count", { count }) : t("title")}
          className={cn("relative", className)}
        >
          <HeartIcon aria-hidden className="size-5" />
          {count > 0 && (
            <span
              aria-hidden
              className="bg-primary text-primary-foreground absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-xs leading-none font-bold"
            >
              {count > MOST_COUNTED ? `${MOST_COUNTED}+` : count}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby={titleId}
        // Below the bar, not over its edge.
        sideOffset={16}
        // By itself the focus would start on a heart, where a second Enter
        // takes the model out.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement)
            event.currentTarget.focus();
        }}
        className="flex flex-col gap-2"
      >
        <h2 id={titleId} className="px-1.5 pt-1 text-lg font-extrabold">
          {t("title")}
        </h2>

        {data && count > 0 ? (
          <>
            <SavedList models={data.models} onLeave={close} />
            <Button asChild variant="outline">
              <Link href="/profile/library?tab=favoriteModels" onClick={close}>
                {t("all")}
              </Link>
            </Button>
          </>
        ) : data ? (
          <>
            <p className="text-muted-foreground px-1.5">
              {libraryT("empty.favoriteModels.description")}
            </p>
            <Button asChild variant="outline">
              <Link href="/catalog" onClick={close}>
                {libraryT("primaryCta")}
              </Link>
            </Button>
          </>
        ) : isError && !isFetching ? (
          <div role="alert" className="flex flex-col gap-2">
            <p className="text-muted-foreground px-1.5">{t("error")}</p>
            <Button variant="outline" onClick={() => void refetch()}>
              {t("retry")}
            </Button>
          </div>
        ) : (
          <div role="status" className="flex flex-col gap-3 p-1.5">
            <span className="sr-only">{t("loading")}</span>
            <Skeleton className="h-14 rounded-2xl" />
            <Skeleton className="h-14 rounded-2xl" />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
