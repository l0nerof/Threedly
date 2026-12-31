import {
  ClayHeapArt,
  NothingFoundArt,
} from "@/src/business/components/ClayArt";
import ClayNote from "@/src/business/components/ClayNote";
import ModelViewer from "@/src/business/components/ModelViewer";
import { DARK_CLAY_WELLS, PEBBLE_CLAYS } from "@/src/business/constants/clay";
import type { PublicationModel } from "@/src/business/hooks/usePublicationModel";
import { intlLocale } from "@/src/business/utils/intlLocale";
import { pickClay } from "@/src/business/utils/pickClay";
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

const WELL = "bg-muted inset-shadow-pressed rounded-3xl";
const UPS = [
  { value: "y", label: "Y" },
  { value: "z", label: "Z" },
] as const;

type EmptyStageProps = {
  art: ReactNode;
  children: ReactNode;
};

/** The place of a model that is not on show. */
function EmptyStage({ art, children }: EmptyStageProps) {
  return (
    <div
      className={cn(
        WELL,
        "flex min-h-80 flex-col items-center justify-center gap-5 p-5 text-center sm:min-h-112",
      )}
    >
      {art}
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
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <dl className="flex flex-wrap gap-2">
        {facts.map(({ name, value }) => (
          <div key={name} className="bg-muted rounded-2xl px-3.5 py-2">
            <dt className="text-muted-foreground text-xs">{name}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {!model.isUpKnown && (
        <div className="flex items-center gap-2 text-sm sm:ml-auto">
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
      <p className="text-muted-foreground text-pretty">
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
        <EmptyStage
          art={
            hasFailed ? (
              <NothingFoundArt />
            ) : (
              // The heap lies at the bottom of its picture.
              <div className="-mt-16 h-44">
                <ClayHeapArt className={pickClay(PEBBLE_CLAYS, title)} />
              </div>
            )
          }
        >
          {hasFailed && (
            <div role="alert" className="flex max-w-md flex-col gap-1.5">
              <p className="text-xl leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
                {t("stage.failed")}
              </p>
              <p className="text-muted-foreground text-balance wrap-anywhere">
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
          className={cn(
            WELL,
            "h-80 sm:h-112",
            pickClay(DARK_CLAY_WELLS, title),
          )}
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
