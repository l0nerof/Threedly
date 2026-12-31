import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ModelDownloadPanelProps = {
  /** The button that downloads the model. */
  children: ReactNode;
  /** What stands behind it: the plan, or what is left of the month's limit. */
  note: ReactNode;
  favorite?: ReactNode;
};

/** How to get the model. */
function ModelDownloadPanel({
  children,
  note,
  favorite,
}: ModelDownloadPanelProps) {
  const t = useTranslations("Downloads");

  return (
    <section
      aria-label={t("label")}
      className="bg-surface inset-shadow-puff flex flex-col gap-4 rounded-3xl border p-4 shadow-md sm:rounded-4xl sm:p-5"
    >
      {children}
      <p className="text-muted-foreground flex min-h-10 items-start gap-2 text-sm text-pretty">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{note}</span>
      </p>
      {favorite}
    </section>
  );
}

export default ModelDownloadPanel;
