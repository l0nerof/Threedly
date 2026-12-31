import { useDownloadsMonth } from "@/src/business/hooks/useDownloads";
import { useQuotaText } from "@/src/business/hooks/useQuotaText";
import { Link } from "@/src/i18n/routing";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { useTranslations } from "next-intl";

/** What is left of the month's downloads. Nothing when it cannot be read. */
export function QuotaMeter({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations("Downloads");
  const quotaText = useQuotaText();
  const { data: month, isError } = useDownloadsMonth();

  if (!month) {
    return isError ? null : <Skeleton className="mx-2 h-7 rounded-xl" />;
  }

  const { left, limit } = month;

  return (
    <div className="flex flex-col gap-1.5 px-2 text-sm">
      <p className="text-pretty">{quotaText(left, limit)}</p>
      <div
        aria-hidden
        className="bg-muted inset-shadow-pressed h-2 overflow-hidden rounded-full"
      >
        <div
          className="bg-chart-4 h-full rounded-full"
          style={{ width: `${limit > 0 ? (left / limit) * 100 : 0}%` }}
        />
      </div>
      {left === 0 && (
        <Link
          href="/pricing"
          onClick={onNavigate}
          className="focus-visible:ring-ring/50 w-fit rounded-md font-semibold underline underline-offset-4 outline-none focus-visible:ring-[3px]"
        >
          {t("plans")}
        </Link>
      )}
    </div>
  );
}
