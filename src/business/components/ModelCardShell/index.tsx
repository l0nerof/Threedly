import FormatBadge from "@/src/business/components/FormatBadge";
import PlanBadge from "@/src/business/components/PlanBadge";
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
  media?: ReactNode;
  actions?: ReactNode;
  className?: string;
  eyebrow?: string;
  formatLabel?: string | null;
  meta?: ReactNode;
  mediaClassName?: string;
  showActionsDivider?: boolean;
  subtitle?: ReactNode;
  titleClassName?: string;
  titleHeadingLevel?: 1 | 2 | 3;
};

function ModelCardShell({
  title,
  href,
  plan,
  planLabel,
  media,
  actions,
  className,
  eyebrow,
  formatLabel,
  meta,
  mediaClassName,
  showActionsDivider = false,
  subtitle,
  titleClassName,
  titleHeadingLevel = 3,
}: ModelCardShellProps) {
  const TitleTag =
    titleHeadingLevel === 1 ? "h1" : titleHeadingLevel === 2 ? "h2" : "h3";
  const formatBadge = formatLabel ? <FormatBadge format={formatLabel} /> : null;

  return (
    <article
      data-slot="model-card-shell"
      className={cn(
        "group/card bg-surface inset-shadow-puff relative flex flex-col rounded-3xl border shadow-xs",
        media ? "p-1.5 sm:rounded-4xl sm:p-2" : "gap-4 p-5",
        href && [
          "ease-spring has-[a:focus-visible]:ring-ring/50 transition-[translate,scale,box-shadow] duration-500 hover:shadow-lg has-[a:active]:duration-100 has-[a:active]:ease-out has-[a:focus-visible]:ring-[3px] motion-safe:hover:-translate-y-1.5 motion-safe:has-[a:active]:scale-98",
          // Reaches below the card, so that a lift does not drop the pointer.
          "before:absolute before:inset-x-6 before:top-full before:h-2",
        ],
        className,
      )}
    >
      {media ? (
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
            className="border-surface absolute top-2 left-2 -rotate-5 border-2 px-2.5 text-sm font-extrabold tracking-normal normal-case shadow-xs"
          />
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-1 flex-col",
          media ? "gap-1.5 px-2 pt-3 pb-3" : "gap-3",
        )}
      >
        {media ? null : (
          <div className="flex flex-wrap items-center gap-2">
            <PlanBadge plan={plan} label={planLabel} />
            {formatBadge}
          </div>
        )}

        {eyebrow ? (
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {eyebrow}
          </p>
        ) : null}

        <TitleTag
          className={cn(
            "line-clamp-2 text-base leading-snug font-semibold tracking-normal wrap-anywhere",
            titleClassName,
          )}
        >
          {href ? (
            // Its overlay makes the whole card clickable, under the buttons.
            <Link
              href={href}
              className="outline-hidden after:absolute after:inset-0 after:z-10 after:rounded-[inherit]"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </TitleTag>

        {subtitle ? (
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        ) : null}

        {meta || (media && formatBadge) ? (
          <div className="mt-auto flex items-center justify-between gap-2">
            <div className="text-muted-foreground min-w-0 text-sm">{meta}</div>
            {media ? formatBadge : null}
          </div>
        ) : null}
      </div>

      {actions ? (
        <>
          {showActionsDivider ? <div className="border-t" /> : null}
          <div
            className={cn("grid grid-cols-2 gap-2", href && "relative z-20")}
          >
            {actions}
          </div>
        </>
      ) : null}
    </article>
  );
}

export default ModelCardShell;
