import FormatBadge from "@/src/business/components/FormatBadge";
import PlanBadge from "@/src/business/components/PlanBadge";
import { CARD_LIFT, CARD_LINK } from "@/src/business/constants/clay";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type ModelCardShellProps = {
  title: string;
  /** Makes the whole card a link that lifts under the pointer. */
  href?: string;
  plan: CatalogPlanKey;
  planLabel: string;
  media: ReactNode;
  actions?: ReactNode;
  actionsClassName?: string;
  className?: string;
  eyebrow?: string;
  formatLabel?: string | null;
  meta?: ReactNode;
  mediaClassName?: string;
  subtitle?: ReactNode;
  titleHeadingLevel?: 2 | 3;
};

function ModelCardShell({
  title,
  href,
  plan,
  planLabel,
  media,
  actions,
  actionsClassName,
  className,
  eyebrow,
  formatLabel,
  meta,
  mediaClassName,
  subtitle,
  titleHeadingLevel = 3,
}: ModelCardShellProps) {
  const TitleTag = titleHeadingLevel === 2 ? "h2" : "h3";

  return (
    <article
      data-slot="model-card-shell"
      className={cn(
        "group/card bg-surface inset-shadow-puff relative flex flex-col rounded-3xl border p-1.5 shadow-xs sm:rounded-4xl sm:p-2",
        href && CARD_LIFT,
        className,
      )}
    >
      <div
        className={cn(
          "bg-muted relative aspect-square overflow-hidden rounded-2xl sm:rounded-3xl",
          mediaClassName,
        )}
      >
        {media}
        <PlanBadge
          plan={plan}
          label={planLabel}
          isSticker
          className="absolute top-2 left-2"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-2 pt-3 pb-3">
        {eyebrow ? (
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {eyebrow}
          </p>
        ) : null}

        <TitleTag className="line-clamp-2 text-base leading-snug font-semibold tracking-normal wrap-anywhere">
          {href ? (
            <Link href={href} className={CARD_LINK}>
              {title}
            </Link>
          ) : (
            title
          )}
        </TitleTag>

        {subtitle ? (
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        ) : null}

        {meta || formatLabel ? (
          <div className="mt-auto flex items-center justify-between gap-2">
            <div className="text-muted-foreground min-w-0 text-sm">{meta}</div>
            {formatLabel ? <FormatBadge format={formatLabel} /> : null}
          </div>
        ) : null}
      </div>

      {actions ? (
        <div
          className={cn(
            "grid grid-cols-2 gap-2",
            href && "relative z-20",
            actionsClassName,
          )}
        >
          {actions}
        </div>
      ) : null}
    </article>
  );
}

export default ModelCardShell;
