import type { LiveScene } from "@/src/business/utils/scene/liveScene";
import type { StageLook } from "@/src/business/utils/stage/looks";
import { stageColors } from "@/src/business/utils/stage/stageColors";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "./useMotion";

/** The tag keeps this far from the edges of the scene (px). */
const TAG_MARGIN = 16;

type UseLiveSceneOptions = {
  /** Brings the models in. The scene is made anew when it changes. */
  furnish: (scene: LiveScene) => Promise<void>;
  /** Picked once the scene is rendered, unless the visitor was faster. */
  firstPick: string;
  look: StageLook;
};

/**
 * Models in 3D that can be picked and moved around. `hostRef` takes the canvas,
 * `frameRef` is the part of it that they are composed in, and `tagRef` goes over
 * the picked one. `scene` is null until all of them are there, and for good
 * when it `hasFailed`: without WebGL, or without a file.
 */
export function useLiveScene({
  furnish,
  firstPick,
  look,
}: UseLiveSceneOptions) {
  const { resolvedTheme } = useTheme();
  const { isCalm, isPlaying } = useMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<LiveScene | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const frame = frameRef.current;
    if (!host || !frame) return;
    let isGone = false;
    let live: LiveScene | null = null;
    const fail = () => {
      live?.destroy();
      live = null;
      if (isGone) return;
      setScene(null);
      setHasFailed(true);
    };
    const placeTag = (top: { x: number; y: number } | null) => {
      const tag = tagRef.current;
      if (!tag || !top) return;
      // Most of it hangs to the left: a tall lamp behind stays in sight.
      const x = Math.min(
        Math.max(top.x, tag.offsetWidth * 0.8 + TAG_MARGIN),
        host.clientWidth - tag.offsetWidth * 0.2 - TAG_MARGIN,
      );
      // It never covers what stands above the scene.
      const y = Math.max(
        top.y,
        frame.offsetTop + tag.offsetHeight + TAG_MARGIN,
      );
      tag.style.setProperty("--tag-x", `${x.toFixed(1)}px`);
      tag.style.setProperty("--tag-y", `${y.toFixed(1)}px`);
    };

    const start = async () => {
      const { LiveScene } =
        await import("@/src/business/utils/scene/liveScene");
      if (isGone) return;
      live = new LiveScene(host, {
        frame,
        isCalm,
        onLost: fail,
        onPick: setPickedId,
        onRendered: () => setPickedId((id) => id ?? firstPick),
        onDraw: placeTag,
      });
      live.setColors(stageColors(host));
      await furnish(live);
      if (!isGone) setScene(live);
    };
    start().catch((error) => {
      console.warn("The scene stays without its 3D", error);
      fail();
    });

    return () => {
      isGone = true;
      live?.destroy();
      setScene(null);
      setHasFailed(false);
    };
  }, [firstPick, furnish, isCalm]);

  useEffect(() => {
    if (!scene) return;
    // The theme's class comes to the page after this effect.
    const frame = requestAnimationFrame(() => {
      if (hostRef.current) scene.setColors(stageColors(hostRef.current));
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, scene]);

  useEffect(() => scene?.setLook(look), [look, scene]);
  useEffect(() => scene?.setPlaying(isPlaying), [isPlaying, scene]);
  useEffect(() => scene?.select(pickedId), [pickedId, scene]);

  return {
    hostRef,
    frameRef,
    tagRef,
    scene,
    hasFailed,
    pickedId,
    pick: setPickedId,
    /** Null until the picked model is there. */
    facts: (pickedId && scene?.factsOf(pickedId)) || null,
  };
}
