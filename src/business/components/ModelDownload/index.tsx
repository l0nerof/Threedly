import DownloadModelButton from "@/src/business/components/DownloadModelButton";
import DownloadNote from "@/src/business/components/DownloadNote";
import DownloadMeter from "@/src/business/components/DownloadNote/DownloadMeter";
import FavoriteModelButton from "@/src/business/components/FavoriteModelButton";
import ModelDownloadPanel from "@/src/business/components/ModelDownloadPanel";
import type { CatalogModel } from "@/src/business/types/catalog";
import type { modelFacts } from "@/src/business/utils/modelFacts";

type ModelDownloadProps = {
  model: Pick<CatalogModel, "id" | "minimum_plan">;
  facts: ReturnType<typeof modelFacts>;
};

/** Everything to do with a model that is liked: to get it, or to keep it. */
function ModelDownload({ model, facts }: ModelDownloadProps) {
  const { id, minimum_plan } = model;

  return (
    <ModelDownloadPanel
      meter={<DownloadMeter modelId={id} minimumPlan={minimum_plan} />}
      note={<DownloadNote modelId={id} minimumPlan={minimum_plan} />}
      favorite={<FavoriteModelButton modelId={id} showLabel />}
    >
      <DownloadModelButton
        modelId={id}
        minimumPlan={minimum_plan}
        details={[facts.format, facts.size].filter(Boolean).join(" · ")}
        size="lg"
        className="h-auto min-h-12 w-full py-2 text-balance whitespace-normal has-[>svg]:px-2"
      />
    </ModelDownloadPanel>
  );
}

export default ModelDownload;
