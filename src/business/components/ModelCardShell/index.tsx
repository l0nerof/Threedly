import FormatBadge from "@/src/business/components/FormatBadge";
import PlanBadge from "@/src/business/components/PlanBadge";
import { CARD, CARD_LINK } from "@/src/business/constants/cards";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { Link } from "@/src/i18n/routing";
import { cn } from "@/src/shared/utils/cn";
import type { ReactNode } from "react";

type ModelCardShellProps = {
  title: string;
  /** Makes the whole card a link that is marked under the pointer. */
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
        "group/card bg-surface relative flex flex-col rounded-2xl border",
        href && CARD,
        className,
      )}
    >
      <div
        className={cn(
          "bg-studio relative aspect-square overflow-hidden rounded-t-[calc(var(--radius-2xl)-1px)] border-b",
          mediaClassName,
        )}
      >
        {media}
        {href && (
          <span
            aria-hidden
            className="selection-corners text-primary pointer-events-none absolute inset-3 opacity-0 transition-[opacity,scale] duration-200 ease-out group-hover/card:scale-100 group-hover/card:opacity-100 motion-safe:scale-108"
          />
        )}
        <PlanBadge
          plan={plan}
          label={planLabel}
          className="absolute top-3 left-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        {eyebrow ? (
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {eyebrow}
          </p>
        ) : null}

        <TitleTag className="line-clamp-2 text-base leading-snug font-medium tracking-normal wrap-anywhere">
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
            <div className="text-muted-foreground min-w-0 font-mono text-xs">
              {meta}
            </div>
            {formatLabel ? <FormatBadge format={formatLabel} /> : null}
          </div>
        ) : null}
      </div>

      {actions ? (
        <div
          className={cn(
            "grid grid-cols-2 gap-2 px-3 pb-3",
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
