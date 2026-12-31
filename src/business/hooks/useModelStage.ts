"use client";

import type {
  LiveStage,
  LiveStageOptions,
} from "@/src/business/utils/stage/liveStage";
import type { StageView } from "@/src/business/utils/stage/modelStage";
import { stageColors } from "@/src/business/utils/stage/stageColors";
import { useTheme } from "next-themes";
import { type RefObject, useEffect, useRef, useState } from "react";
import type { Object3D } from "three";

type ModelStageOptions = {
  hasGrid?: boolean;
  /** Where the camera starts from, when not in front of the model. */
  view?: StageView | null;
  onDraw?: LiveStageOptions["onDraw"];
};

/**
 * A model on a live stage inside `hostRef`, in the colours of the theme. The
 * stage is null until the model stands there. `source` is the address of a GLB,
 * a model that is read already, or null while it still is not.
 */
export function useModelStage(
  hostRef: RefObject<HTMLElement | null>,
  source: string | Object3D | null,
  options: ModelStageOptions = {},
) {
  const { resolvedTheme } = useTheme();
  const [stage, setStage] = useState<LiveStage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !source) return;
    let isGone = false;
    let live: LiveStage | null = null;
    const fail = () => {
      live?.destroy();
      live = null;
      if (isGone) return;
      setStage(null);
      setHasFailed(true);
    };

    const start = async () => {
      const [{ LiveStage }, { loadModel }] = await Promise.all([
        import("@/src/business/utils/stage/liveStage"),
        import("@/src/business/utils/stage/loadModel"),
      ]);
      const model =
        typeof source === "string" ? await loadModel(source) : source;
      if (isGone) return;
      live = new LiveStage(host, {
        onLost: fail,
        onDraw: (...drawn) => latest.current.onDraw?.(...drawn),
      });
      live.setColors(stageColors(host));
      live.setGrid(latest.current.hasGrid ?? true);
      live.show(model, latest.current.view ?? undefined);
      setStage(live);
    };
    start().catch(fail);

    return () => {
      isGone = true;
      live?.destroy();
      setStage(null);
      setHasFailed(false);
    };
  }, [hostRef, source]);

  useEffect(() => {
    if (!stage) return;
    // The theme's class comes to the page after this effect.
    const frame = requestAnimationFrame(() => {
      if (hostRef.current) stage.setColors(stageColors(hostRef.current));
    });
    return () => cancelAnimationFrame(frame);
  }, [hostRef, resolvedTheme, stage]);

  return { stage, hasFailed };
}
