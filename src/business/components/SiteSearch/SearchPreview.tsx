import RenderRegion from "@/src/business/components/RenderRegion";
import type { LocaleCode } from "@/src/business/constants/localization";
import {
  CATALOG_SCENE,
  CATEGORY_SCENES,
} from "@/src/business/constants/scenes";
import { useMotion } from "@/src/business/hooks/useMotion";
import type { FoundModel, SearchAnswer } from "@/src/business/types/search";
import { localizedName } from "@/src/business/utils/categories";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import { pluralForm } from "@/src/business/utils/pluralForm";
import type { LiveStage } from "@/src/business/utils/stage/liveStage";
import type { StageSide } from "@/src/business/utils/stage/modelStage";
import { stageColors } from "@/src/business/utils/stage/stageColors";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

/** How long a model has to stay chosen for its file to load (ms). */
const STAY = 140;

const AXES = [
  { axis: "X", side: "width", className: "text-axis-x" },
  { axis: "Y", side: "depth", className: "text-axis-y" },
  { axis: "Z", side: "height", className: "text-axis-z" },
] as const;

type Shown = { source: string; size: Record<StageSide, number> };

/** The cover of a model until the model itself is there and turns. */
function TurningModel({ model, title }: { model: FoundModel; title: string }) {
  const { resolvedTheme } = useTheme();
  const { isPlaying } = useMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<LiveStage | null>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const source = model.preview_model_path;
  const isLive = shown !== null && shown.source === source;

  useEffect(
    () => () => {
      stageRef.current?.destroy();
      stageRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!source) return;
    let isGone = false;
    const show = async () => {
      const [{ LiveStage }, { loadModel }] = await Promise.all([
        import("@/src/business/utils/stage/liveStage"),
        import("@/src/business/utils/stage/loadModel"),
      ]);
      const object = await loadModel(source);
      const host = hostRef.current;
      if (isGone || !host) return;
      if (!stageRef.current) {
        stageRef.current = new LiveStage(host, {
          onLost: () => {
            stageRef.current?.destroy();
            stageRef.current = null;
            setShown(null);
          },
        });
        stageRef.current.setGrid(true);
      }
      stageRef.current.setColors(stageColors(host));
      stageRef.current.show(object);
      setShown({ source, size: stageRef.current.size });
    };
    const timer = window.setTimeout(() => {
      // A narrow screen has no room for the preview: CSS hides it.
      if (!hostRef.current?.clientWidth) return;
      // Without WebGL or the file, the cover just stays a picture.
      show().catch(() => {});
    }, STAY);
    return () => {
      isGone = true;
      window.clearTimeout(timer);
    };
  }, [resolvedTheme, source]);

  useEffect(() => {
    stageRef.current?.setTurning(isPlaying);
  }, [isPlaying, shown]);

  return (
    <>
      <div className="relative min-h-0 flex-1">
        <Image
          src={model.cover_image_path}
          alt=""
          fill
          sizes="448px"
          className={cn(
            source ? "object-contain" : "object-cover",
            isLive && "invisible",
          )}
        />
        <div
          ref={hostRef}
          className={cn("absolute inset-0", !isLive && "invisible")}
        />
      </div>
      <Caption title={title}>
        {isLive &&
          AXES.map(({ axis, className, side }) => (
            <span key={axis} className="mr-3">
              <span className={className}>{axis}</span>{" "}
              {Math.round(shown.size[side] * 100)}
            </span>
          ))}
      </Caption>
    </>
  );
}

function Caption({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-surface border-t px-4 py-3">
      <p className="truncate font-medium">{title}</p>
      <p className="text-muted-foreground h-5 truncate font-mono text-xs leading-5 tabular-nums">
        {children}
      </p>
    </div>
  );
}

type SearchPreviewProps = {
  answer: SearchAnswer;
  /** The id of the chosen result. Without one, it is the first model. */
  chosenId: string | null;
  className?: string;
};

/**
 * What the chosen result looks like, for those who see it: the list beside it
 * says the same in words.
 */
export function SearchPreview({
  answer: { categories, designers, models },
  chosenId,
  className,
}: SearchPreviewProps) {
  const t = useTranslations("Catalog.resultsArea");
  const locale = useLocale() as LocaleCode;
  const category = categories.find(({ id }) => id === chosenId);
  const designer = designers.find(({ id }) => id === chosenId);
  const model = models.find(({ id }) => id === chosenId) ?? models[0];
  const scene = (category && CATEGORY_SCENES[category.slug]) ?? CATALOG_SCENE;

  return (
    <div
      aria-hidden
      className={cn("bg-studio flex-col overflow-hidden", className)}
    >
      {model && !category && !designer ? (
        <TurningModel
          model={model}
          title={localizedModelText(model, locale).title}
        />
      ) : (
        <>
          <div className="relative min-h-0 flex-1">
            <RenderRegion
              key={scene}
              scene={scene}
              sizes="1400px"
              regionClassName="h-1/2 w-3/5"
              isRoaming
              className="motion-safe:animate-in motion-safe:fade-in absolute inset-0 duration-300"
            />
          </div>
          {(category || designer) && (
            <Caption
              title={
                category
                  ? localizedName(category, locale)
                  : `@${designer?.username}`
              }
            >
              {category &&
                t("count", {
                  count: category.modelsCount,
                  form: pluralForm(category.modelsCount, locale),
                })}
            </Caption>
          )}
        </>
      )}
    </div>
  );
}
