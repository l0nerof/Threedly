import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { Button } from "@/src/shared/components/Button";
import { Info, ScanEye } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ModelDownloadPanelProps = {
  plan: CatalogPlanKey;
  /** The button that downloads the model. */
  children: ReactNode;
  favorite?: ReactNode;
};

/** How to get the model and which plan it takes. */
function ModelDownloadPanel({
  plan,
  children,
  favorite,
}: ModelDownloadPanelProps) {
  const t = useTranslations("ModelPage.download");

  return (
    <section
      aria-label={t("label")}
      className="bg-surface inset-shadow-puff flex flex-col gap-4 rounded-3xl border p-4 shadow-md sm:rounded-4xl sm:p-5"
    >
      {children}
      <p className="text-muted-foreground flex items-start gap-2 text-sm text-pretty">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {t("access", { plan })}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled>
          <ScanEye aria-hidden />
          {t("previewButton")}
        </Button>
        {favorite}
      </div>
    </section>
  );
}

export default ModelDownloadPanel;
