import PlanBadge from "@/src/business/components/PlanBadge";
import Username from "@/src/business/components/Username";
import type { MarketplacePlanKey } from "@/src/business/constants/plans";
import type { SceneFacts } from "@/src/business/utils/scene/sceneStage";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { ArrowRight, RotateCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Ref } from "react";

type SceneTagProps = {
  /** `useLiveScene` keeps it over the picked model. */
  ref: Ref<HTMLDivElement>;
  title: string;
  /** The model's page. */
  href: string;
  facts: SceneFacts;
  plan?: MarketplacePlanKey;
  author?: string;
  onTurn: () => void;
};

/** What the picked model of a scene is, and the way to its page. */
function SceneTag({
  ref,
  title,
  href,
  facts,
  plan,
  author,
  onTurn,
}: SceneTagProps) {
  const t = useTranslations("SceneTag");
  const locale = useLocale();
  const sides = [
    { axis: "X", metres: facts.width, className: "text-axis-x" },
    { axis: "Y", metres: facts.depth, className: "text-axis-y" },
    { axis: "Z", metres: facts.height, className: "text-axis-z" },
  ];

  return (
    <div
      ref={ref}
      className="bg-popover absolute top-0 left-0 flex w-64 translate-x-[calc(var(--tag-x)-80%)] translate-y-[calc(var(--tag-y)-100%-0.875rem)] flex-col gap-3 rounded-xl border p-3 shadow-lg will-change-transform"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          {author && (
            <p className="text-muted-foreground truncate text-xs">
              <Username username={author} />
            </p>
          )}
        </div>
        {plan && <PlanBadge plan={plan} />}
      </div>
      <dl className="text-muted-foreground flex gap-3 font-mono text-xs tabular-nums">
        {sides.map(({ axis, className, metres }) => (
          <div key={axis} className="flex gap-1">
            <dt className={className}>{axis}</dt>
            <dd>{Math.round(metres * 100)}</dd>
          </div>
        ))}
        <div className="ml-auto">
          <dt className="sr-only">{t("triangles")}</dt>
          <dd>▲ {facts.triangles.toLocaleString(locale)}</dd>
        </div>
      </dl>
      <div className="flex gap-1.5">
        <Button asChild size="sm" className="flex-1">
          <Link href={href}>
            {t("open")}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={t("turn")}
          title={t("turn")}
          onClick={onTurn}
        >
          <RotateCw aria-hidden />
        </Button>
      </div>
    </div>
  );
}

export default SceneTag;
