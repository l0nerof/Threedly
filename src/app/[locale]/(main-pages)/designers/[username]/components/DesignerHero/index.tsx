import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { CLAY_TONES } from "@/src/business/constants/clay";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { DesignerProfile } from "@/src/business/types/designer";
import { pickClay } from "@/src/business/utils/pickClay";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";

type DesignerHeroProps = {
  designer: DesignerProfile;
  modelsCount: number;
};

/** Who the designer is, on a slab of the clay that their avatar is made of. */
function DesignerHero({
  designer: { avatar_path, bio, id, plan_key, username },
  modelsCount,
}: DesignerHeroProps) {
  const t = useTranslations("Designers.profile");
  const catalog = useTranslations("Catalog.resultsArea");
  const locale = useLocale();

  return (
    <header
      className={cn(
        "inset-shadow-puff relative isolate flex w-full flex-col items-start gap-x-8 gap-y-5 overflow-hidden rounded-4xl border p-5 shadow-md sm:p-7 md:flex-row md:items-center lg:gap-x-10 lg:p-9",
        pickClay(CLAY_TONES, username),
      )}
    >
      <div
        aria-hidden
        className="from-surface-elevated/80 motion-safe:animate-clay-light dark:from-foreground/20 absolute -inset-y-1/3 -left-24 -z-10 aspect-square bg-radial-[closest-side] to-transparent"
      />
      <ProfileAvatar
        avatarPath={avatar_path}
        username={username}
        alt={t("avatarAlt", { username })}
        className="bg-surface/75 motion-safe:animate-clay-breathe size-24 shadow-md sm:size-32 lg:size-40"
        sizes="(min-width: 1024px) 160px, (min-width: 640px) 128px, 96px"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h1 className="text-3xl leading-none wrap-anywhere sm:text-5xl lg:text-6xl">
          <Username username={username} />
        </h1>
        <div className="flex items-center gap-3 font-semibold">
          <PlanBadge plan={plan_key} label={PLAN_LABELS[plan_key]} isSticker />
          {catalog("count", {
            count: modelsCount,
            form: pluralForm(modelsCount, locale),
          })}
        </div>
        {bio && (
          <p className="max-w-prose text-pretty wrap-anywhere whitespace-pre-line sm:text-lg">
            {bio}
          </p>
        )}
      </div>
      <FollowDesignerButton designerId={id} size="lg" labelClassName="inline" />
    </header>
  );
}

export default DesignerHero;
