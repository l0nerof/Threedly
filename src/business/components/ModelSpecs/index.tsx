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
  /** What is not known is left out. */
  specs: Partial<Record<(typeof SPECS)[number], string | null>>;
};

/** The facts about a model, as the properties of an object in an editor. */
function ModelSpecs({ specs }: ModelSpecsProps) {
  const t = useTranslations("ModelPage.specs");

  return (
    <section className="flex flex-col gap-3 p-5 sm:p-6">
      <h2 className="text-sm">{t("title")}</h2>
      <dl className="grid gap-y-2.5 text-sm">
        {SPECS.filter((name) => specs[name]).map((name) => (
          <div key={name} className="flex items-baseline gap-3">
            <dt className="text-muted-foreground">{t(name)}</dt>
            <span
              aria-hidden
              className="border-stage-edge min-w-4 flex-1 border-b border-dotted"
            />
            <dd className="font-mono tabular-nums">{specs[name]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default ModelSpecs;
