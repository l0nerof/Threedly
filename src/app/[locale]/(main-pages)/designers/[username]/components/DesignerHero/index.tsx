import DotField from "@/src/business/components/DotField";
import FollowDesignerButton from "@/src/business/components/FollowDesignerButton";
import PlanBadge from "@/src/business/components/PlanBadge";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import type { CatalogModel } from "@/src/business/types/catalog";
import type { DesignerProfile } from "@/src/business/types/designer";
import { pluralForm } from "@/src/business/utils/pluralForm";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import DesignerStage, { type StagedModel } from "../DesignerStage";

type DesignerHeroProps = {
  designer: DesignerProfile;
  models: CatalogModel[];
  modelsCount: number;
  /** The way back. */
  back: ReactNode;
};

/** Who the designer is, beside what they have made. */
function DesignerHero({
  designer: { avatar_path, bio, id, plan_key, username },
  models,
  modelsCount,
  back,
}: DesignerHeroProps) {
  const t = useTranslations("Designers.profile");
  const catalog = useTranslations("Catalog.resultsArea");
  const locale = useLocale();

  const staged = models.filter(
    (model): model is StagedModel => model.preview_model_path !== null,
  );
  const about = (
    <div className="flex min-w-0 flex-col items-start gap-5 pt-3 pb-6 *:pointer-events-auto lg:pb-10">
      {back}
      <div className="flex items-center gap-4 lg:mt-auto">
        <ProfileAvatar
          avatarPath={avatar_path}
          username={username}
          alt={t("avatarAlt", { username })}
          className="size-16 sm:size-20"
          sizes="80px"
        />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-2xl leading-tight wrap-anywhere sm:text-3xl">
            <Username username={username} />
          </h1>
          <div className="text-muted-foreground flex items-center gap-2.5 font-mono text-sm">
            <PlanBadge plan={plan_key} label={PLAN_LABELS[plan_key]} />
            {catalog("count", {
              count: modelsCount,
              form: pluralForm(modelsCount, locale),
            })}
          </div>
        </div>
      </div>
      {bio && (
        <p className="text-muted-foreground max-w-prose text-pretty wrap-anywhere whitespace-pre-line">
          {bio}
        </p>
      )}
      <FollowDesignerButton designerId={id} size="lg" labelClassName="inline" />
    </div>
  );

  return (
    <header className="bg-studio relative isolate overflow-clip border-b pt-14">
      {staged.length > 0 ? (
        <DesignerStage models={staged}>{about}</DesignerStage>
      ) : (
        <DotField>
          <div className="container">{about}</div>
        </DotField>
      )}
    </header>
  );
}

export default DesignerHero;
