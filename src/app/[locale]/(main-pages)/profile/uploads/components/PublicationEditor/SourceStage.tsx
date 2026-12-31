import BoundingBox from "@/src/business/components/BoundingBox";
import ClayNote from "@/src/business/components/ClayNote";
import ModelViewer from "@/src/business/components/ModelViewer";
import type { PublicationModel } from "@/src/business/hooks/usePublicationModel";
import { intlLocale } from "@/src/business/utils/intlLocale";
import {
  type ModelSize,
  measureModel,
} from "@/src/business/utils/stage/measureModel";
import type { ReadModel } from "@/src/business/utils/stage/readModelFile";
import { Button } from "@/src/shared/components/Button";
import { Segments } from "@/src/shared/components/Segments";
import { cn } from "@/src/shared/utils/cn";
import { Rotate3d } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useMemo, useRef } from "react";

const PLACE =
  "bg-stage relative h-80 overflow-hidden rounded-xl border sm:h-112";
const UPS = [
  { value: "y", label: "Y" },
  { value: "z", label: "Z" },
] as const;

type EmptyStageProps = {
  children: ReactNode;
  isBroken?: boolean;
};

/** The box of a model that is not on show. */
function EmptyStage({ children, isBroken }: EmptyStageProps) {
  return (
    <div
      data-box-track
      className={cn(
        PLACE,
        "isolate flex flex-col items-center justify-end gap-3 p-5 text-center sm:pb-8",
      )}
    >
      <BoundingBox
        isBroken={isBroken}
        className="absolute! inset-x-0 top-0 -z-10 h-1/2 sm:h-3/5"
      />
      {children}
    </div>
  );
}

/** What the file is made of, for its author to check against the editor. */
function SourceFacts({
  model,
  onTurnUp,
}: {
  model: ReadModel;
  onTurnUp: PublicationModel["turnUp"];
}) {
  const t = useTranslations("Profile.uploads.editor.stage");
  const locale = useLocale();
  const size = useMemo(() => measureModel(model.object), [model.object]);
  const number = (value: number) => value.toLocaleString(intlLocale(locale));
  const centimetres = (side: keyof ModelSize) =>
    number(Math.round(size[side] * 100));
  const facts = [
    { name: t("triangles"), value: number(model.triangles) },
    { name: t("materials"), value: number(model.materials) },
    model.isMetric && {
      name: t("size"),
      value: t("sides", {
        width: centimetres("width"),
        depth: centimetres("depth"),
        height: centimetres("height"),
      }),
    },
  ].filter((fact) => fact !== false);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
      <dl className="flex flex-wrap gap-x-6 gap-y-1">
        {facts.map(({ name, value }) => (
          <div key={name} className="flex gap-2">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="font-mono tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {!model.isUpKnown && (
        <div className="flex items-center gap-2 sm:ml-auto">
          <span aria-hidden className="text-muted-foreground">
            {t("up")}
          </span>
          <Segments
            label={t("up")}
            value={model.up}
            options={UPS}
            onChange={(up) => void onTurnUp(up)}
          />
        </div>
      )}
    </div>
  );
}

type SourceStageProps = {
  model: PublicationModel;
  title: string;
};

/** The model of the draft in 3D, or why it is not there. */
function SourceStage({ model, title }: SourceStageProps) {
  const t = useTranslations("Profile.uploads.editor");
  const placeRef = useRef<HTMLDivElement>(null);
  const files = model.missing.join(", ");
  const hasFailed = model.state === "failed";

  function read() {
    model.read();
    // The pressed button gives its place to the model.
    placeRef.current?.focus({ preventScroll: true });
  }

  if (model.state === "unviewable")
    return (
      <p className="text-muted-foreground text-sm text-pretty">
        {t("stage.unviewable")}
      </p>
    );

  return (
    <div
      ref={placeRef}
      role="group"
      aria-label={title}
      tabIndex={-1}
      className="flex flex-col gap-4 outline-none"
    >
      {hasFailed || model.state === "saved" ? (
        <EmptyStage isBroken={hasFailed}>
          {hasFailed && (
            <div role="alert" className="flex max-w-md flex-col gap-1.5">
              <p className="text-lg leading-tight font-semibold">
                {t("stage.failed")}
              </p>
              <p className="text-muted-foreground text-sm text-pretty wrap-anywhere">
                {model.canRetry
                  ? t("stage.notLoaded")
                  : files
                    ? t("stage.incomplete", { files })
                    : t("stage.failedHint")}
              </p>
            </div>
          )}
          {(!hasFailed || model.canRetry) && (
            <Button type="button" variant="outline" onClick={read}>
              {!hasFailed && <Rotate3d aria-hidden />}
              {t(hasFailed ? "retry" : "stage.show")}
            </Button>
          )}
        </EmptyStage>
      ) : (
        <ModelViewer
          title={title}
          source={model.data?.object ?? null}
          isMetric={model.data?.isMetric}
          className={PLACE}
        />
      )}
      {model.data && <SourceFacts model={model.data} onTurnUp={model.turnUp} />}
      {model.data && files && (
        <ClayNote tone="info">{t("stage.missing", { files })}</ClayNote>
      )}
    </div>
  );
}

export default SourceStage;
