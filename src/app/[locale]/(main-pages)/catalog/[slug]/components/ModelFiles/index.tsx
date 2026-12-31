import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import ModelFileList from "@/src/business/components/ModelFileList";
import type { CatalogPlanKey } from "@/src/business/types/catalog";
import { fetchPublicModelFiles } from "@/src/business/utils/supabase/modelFiles";
import { getTranslations } from "next-intl/server";

type ModelFilesProps = {
  modelId: string;
  minimumPlan: CatalogPlanKey;
  locale: string;
};

async function ModelFiles({ modelId, minimumPlan, locale }: ModelFilesProps) {
  const [t, result] = await Promise.all([
    getTranslations({ locale, namespace: "ModelPage.files" }),
    fetchPublicModelFiles(modelId),
  ]);

  if (!result.ok) {
    return (
      <p role="alert" className="text-destructive">
        {t("error")}
      </p>
    );
  }

  if (result.files.length === 0) {
    return <p className="text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <>
      {result.files.length > 1 && (
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      )}
      <ModelFileList
        files={result.files}
        locale={locale}
        primaryLabel={t("primary")}
        getKey={(file) => file.id}
        renderAction={(file) => (
          <DownloadModelButton
            modelId={modelId}
            minimumPlan={minimumPlan}
            fileId={file.id}
            fileName={file.file_name}
            variant="outline"
            labelClassName="hidden sm:inline"
          />
        )}
      />
    </>
  );
}

export default ModelFiles;
