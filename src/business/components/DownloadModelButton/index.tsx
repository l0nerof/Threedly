"use client";

import SignInLink from "@/src/business/components/SignInLink";
import { PLAN_LABELS } from "@/src/business/constants/plans";
import { useModelAccess } from "@/src/business/hooks/useDownloads";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { downloadsMonth } from "@/src/business/utils/downloadsMonth";
import { formatDay } from "@/src/business/utils/formatDay";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import {
  CalendarClock,
  CircleCheck,
  Download,
  LoaderCircle,
  Lock,
  LogIn,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { useModelDownload } from "./useModelDownload";

type DownloadModelButtonProps = {
  modelId: string;
  /** The plan that the model takes. */
  minimumPlan: CatalogPlanKey;
  fileId?: string;
  fileName?: string;
  /** What the button itself says after "Download", as in "GLB · 1.8 MB". */
  details?: string;
  className?: string;
  /** Where the button is narrow, it can hide its label and keep the icon. */
  labelClassName?: string;
  /** A small one says it in a word or two. */
  size?: Extract<ComponentProps<typeof Button>["size"], "lg" | "sm">;
  variant?: ComponentProps<typeof Button>["variant"];
};

/**
 * Leads to a model's file, or to what the viewer lacks for it: an account, a
 * plan or a new month. The server decides anew at each press.
 */
function DownloadModelButton({
  modelId,
  minimumPlan,
  fileId,
  fileName,
  details,
  className,
  labelClassName,
  size = "sm",
  variant,
}: DownloadModelButtonProps) {
  const t = useTranslations("Downloads");
  const locale = useLocale();
  const access = useModelAccess(modelId, minimumPlan);
  const { download, isPending } = useModelDownload({
    modelId,
    ...(fileId ? { fileId } : {}),
  });

  const isLarge = size === "lg";
  const buttonProps = { variant, size, className };
  const iconClassName = isLarge ? "size-5" : "size-4";

  // A press that has started ends here, whatever is known by then.
  if (!isPending && access.status === "guest") {
    return (
      <Button asChild {...buttonProps}>
        <SignInLink
          aria-label={t("signIn")}
          title={isLarge ? undefined : t("signIn")}
        >
          <LogIn aria-hidden className={iconClassName} />
          <span className={labelClassName}>
            {isLarge ? t("signIn") : t("button")}
          </span>
        </SignInLink>
      </Button>
    );
  }

  if (!isPending && (access.status === "plan" || access.status === "limit")) {
    const isPlan = access.status === "plan";
    const plan = PLAN_LABELS[minimumPlan];
    const { end } = downloadsMonth();
    const reason = isPlan
      ? t("needsPlan", { plan })
      : t("needsDate", { date: formatDay(end, locale) });
    const Icon = isPlan ? Lock : CalendarClock;

    return (
      <Button asChild {...buttonProps}>
        <Link href="/pricing" aria-label={`${reason} ${t("plans")}`}>
          <Icon aria-hidden className={iconClassName} />
          <span className={labelClassName}>
            {isLarge
              ? t("plans")
              : isPlan
                ? t("planShort", { plan })
                : t("dateShort", { date: formatDay(end, locale, "short") })}
          </span>
        </Link>
      </Button>
    );
  }

  const isAgain = access.status === "again";
  const name = fileName ?? details;
  const label = t(isAgain ? "again" : "button");
  const fullLabel = name
    ? t(isAgain ? "againFile" : "downloadFile", { name })
    : label;
  const Icon = isPending ? LoaderCircle : isAgain ? CircleCheck : Download;

  return (
    <Button
      type="button"
      {...buttonProps}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={isPending ? t("pending") : fullLabel}
      title={isAgain ? t("note.again") : undefined}
      onClick={download}
    >
      <Icon
        className={cn(iconClassName, isPending && "motion-safe:animate-spin")}
        aria-hidden
      />
      <span className={labelClassName}>
        {isPending
          ? t(isLarge ? "pending" : "pendingShort")
          : isAgain && !isLarge
            ? t("againShort")
            : details
              ? fullLabel
              : label}
      </span>
    </Button>
  );
}

export default DownloadModelButton;
