import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { CARD_LIFT, CARD_LINK } from "@/src/business/constants/clay";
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
};

/** The whole card leads to the designer's page. */
function DesignerCard({
  designer: { avatar_path, bio, covers, id, model_count, plan_key, username },
  from,
  showPlan = false,
  titleHeadingLevel = 3,
}: DesignerCardProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale();
  const TitleTag = titleHeadingLevel === 2 ? "h2" : "h3";
  const query = from ? `?${new URLSearchParams({ from })}` : "";

  return (
    <article
      className={cn(
        "bg-card inset-shadow-puff relative flex h-full flex-col gap-3.5 rounded-3xl border p-4.5 shadow-xs sm:rounded-4xl xl:p-5.5",
        CARD_LIFT,
      )}
    >
      <div className="flex items-center gap-3.5">
        <ProfileAvatar
          avatarPath={avatar_path}
          username={username}
          className="size-14"
          sizes="56px"
        />
        <div className="flex min-w-0 flex-col">
          <TitleTag className="text-lg leading-tight font-extrabold tracking-tight wrap-anywhere">
            <Link href={`/designers/${username}${query}`} className={CARD_LINK}>
              <Username username={username} />
            </Link>
          </TitleTag>
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            {t("count", {
              count: model_count,
              form: pluralForm(model_count, locale),
            })}
            {showPlan && (
              <PlanBadge
                plan={plan_key}
                label={PLAN_LABELS[plan_key]}
                isSticker
              />
            )}
          </div>
        </div>
      </div>
      {bio && (
        <p className="text-muted-foreground line-clamp-3 wrap-anywhere">
          {bio}
        </p>
      )}
      <div className="mt-auto flex min-h-11 items-center justify-between gap-3">
        <div className="flex min-w-0 -space-x-2">
          {covers?.map((cover, index) => (
            <span
              key={index}
              className="bg-muted ring-card relative size-11.5 overflow-hidden rounded-2xl ring-3"
            >
              <Image
                src={cover}
                alt=""
                fill
                sizes="46px"
                className="object-cover"
              />
            </span>
          ))}
        </div>
        <FollowDesignerButton
          designerId={id}
          labelClassName="inline"
          className="relative z-20"
        />
      </div>
    </article>
  );
}

export default DesignerCard;
