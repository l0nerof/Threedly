import DownloadMarks from "@/src/business/components/DownloadMarks";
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
    return isError ? null : <Skeleton className="mx-2 h-7 rounded-md" />;
  }

  const { left, limit } = month;

  return (
    <div className="flex flex-col gap-2 px-2 text-sm">
      <p className="text-muted-foreground text-pretty">
        {quotaText(left, limit)}
      </p>
      <DownloadMarks left={left} limit={limit} />
      {left === 0 && (
        <Link
          href="/pricing"
          onClick={onNavigate}
          className="focus-visible:ring-ring/50 w-fit rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
        >
          {t("plans")}
        </Link>
      )}
    </div>
  );
}
