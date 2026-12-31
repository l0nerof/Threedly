import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { CARD, CARD_LINK } from "@/src/business/constants/cards";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { Designer } from "@/src/business/types/designer";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";

type DesignerCardProps = {
  designer: Designer;
  /** Where the designer's page leads back to, if not to the list of designers. */
  from?: string;
  /** Whether to name the designer's own plan. */
  showPlan?: boolean;
  titleHeadingLevel?: 2 | 3;
  /** "eager" for the cards that a page opens with. */
  imageLoading?: "eager" | "lazy";
};

/** The whole card leads to the designer's page. */
function DesignerCard({
  designer: { avatar_path, bio, covers, id, model_count, plan_key, username },
  from,
  showPlan = false,
  titleHeadingLevel = 3,
  imageLoading = "lazy",
}: DesignerCardProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale();
  const TitleTag = titleHeadingLevel === 2 ? "h2" : "h3";
  const query = from ? `?${new URLSearchParams({ from })}` : "";

  return (
    <article
      className={cn(
        "bg-card @container relative flex h-full flex-col gap-4 rounded-2xl border p-4",
        CARD,
      )}
    >
      <div className="flex items-center gap-3">
        <ProfileAvatar
          avatarPath={avatar_path}
          username={username}
          className="size-11"
          sizes="44px"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <TitleTag className="text-base leading-tight font-medium tracking-normal wrap-anywhere">
            <Link href={`/designers/${username}${query}`} className={CARD_LINK}>
              <Username username={username} />
            </Link>
          </TitleTag>
          <div className="text-muted-foreground flex items-center gap-2 font-mono text-xs whitespace-nowrap">
            {t("count", {
              count: model_count,
              form: pluralForm(model_count, locale),
            })}
            {showPlan && (
              <PlanBadge plan={plan_key} label={PLAN_LABELS[plan_key]} />
            )}
          </div>
        </div>
        <FollowDesignerButton designerId={id} className="relative z-20" />
      </div>
      {bio && (
        <p className="text-muted-foreground line-clamp-2 text-sm wrap-anywhere">
          {bio}
        </p>
      )}
      {covers && covers.length > 0 && (
        <div className="mt-auto grid grid-cols-3 gap-2">
          {covers.map((cover, index) => (
            <span
              key={index}
              className="bg-studio relative aspect-square overflow-hidden rounded-lg"
            >
              <Image
                src={cover}
                alt=""
                fill
                sizes="(min-width: 1024px) 140px, 30vw"
                loading={imageLoading}
                className="object-cover"
              />
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

export default DesignerCard;
