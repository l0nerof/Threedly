import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";

const SPECS = [
  "format",
  "size",
  "polygons",
  "category",
  "downloads",
  "updated",
] as const;

type ModelSpecsProps = {
  /** One of `CLAY_TONES`. */
  clay: string;
  /** What is not known is left out. */
  specs: Partial<Record<(typeof SPECS)[number], string | null>>;
};

/** The facts about a model, stuck on as clay labels. */
function ModelSpecs({ clay, specs }: ModelSpecsProps) {
  const t = useTranslations("ModelPage.specs");

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl sm:text-2xl">{t("title")}</h2>
      <dl className="flex flex-wrap gap-x-2 gap-y-2.5">
        {SPECS.filter((name) => specs[name]).map((name, index) => (
          <div
            key={name}
            className={cn(
              "border-surface ease-spring motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-75 fill-mode-backwards -rotate-2 rounded-2xl border-3 px-3.5 py-2 shadow-sm duration-500 nth-[3n+1]:-rotate-1 nth-[3n+2]:rotate-1",
              clay,
            )}
            style={{ animationDelay: `${150 + index * 50}ms` }}
          >
            <dt className="text-xs font-medium">{t(name)}</dt>
            <dd className="text-lg leading-tight font-extrabold">
              {specs[name]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default ModelSpecs;
