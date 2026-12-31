"use client";

import MotionButton from "@/src/business/components/MotionButton";
import SceneTag from "@/src/business/components/SceneTag";
import { useLiveScene } from "@/src/business/hooks/useLiveScene";
import type { CatalogModel } from "@/src/business/types/catalog";
import { localizedModelText } from "@/src/business/utils/localizedModelText";
import type { LiveScene } from "@/src/business/utils/scene/liveScene";
import { useLocale } from "next-intl";
import { type ReactNode, useCallback } from "react";

/** How many models stand in the row, and on a narrow screen. */
const ROW = 4;
const NARROW_ROW = 2;
/** An eighth of a turn for a press of the button. */
const TURN = Math.PI / 4;

/** A model whose file can be shown in 3D. */
export type StagedModel = CatalogModel & { preview_model_path: string };

type DesignerStageProps = {
  /** One at least. */
  models: StagedModel[];
  /** Who the designer is. */
  children: ReactNode;
};

/** The designer's newest models side by side, to pick and to move. */
function DesignerStage({ models, children }: DesignerStageProps) {
  const locale = useLocale();
  const furnish = useCallback(
    async (scene: LiveScene) => {
      const [{ loadModel }, { measureModel }, { lineUp }] = await Promise.all([
        import("@/src/business/utils/stage/loadModel"),
        import("@/src/business/utils/stage/measureModel"),
        import("@/src/business/utils/scene/lineUp"),
      ]);
      const isNarrow = window.matchMedia("(max-width: 639px)").matches;
      const row = models.slice(0, isNarrow ? NARROW_ROW : ROW);
      const files = await Promise.all(
        row.map(({ preview_model_path }) => loadModel(preview_model_path)),
      );
      const { cameraFor, places, reach } = lineUp(files.map(measureModel));
      scene.compose({ camera: cameraFor, reach: { x: reach, z: 1.2 } });
      files.forEach((file, index) =>
        scene.add(row[index].id, file, places[index]),
      );
    },
    [models],
  );
  const { facts, frameRef, hostRef, pickedId, scene, tagRef } = useLiveScene({
    furnish,
    firstPick: models[0].id,
    look: "render",
  });
  const picked = models.find(({ id }) => id === pickedId);

  return (
    <>
      <div
        ref={hostRef}
        aria-hidden
        className="absolute inset-0 touch-pan-y select-none"
      />
      <div className="pointer-events-none relative container grid gap-x-10 lg:min-h-112 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
        {children}
        <div ref={frameRef} className="h-80 min-w-0 lg:h-auto" />
      </div>
      {scene && picked && facts && (
        <SceneTag
          ref={tagRef}
          title={localizedModelText(picked, locale).title}
          href={`/catalog/${picked.slug}`}
          facts={facts}
          plan={picked.minimum_plan}
          onTurn={() => scene.turn(picked.id, TURN)}
        />
      )}
      {scene && <MotionButton className="absolute top-17 right-3" />}
    </>
  );
}

export default DesignerStage;
