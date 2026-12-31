"use client";

import LookSwitch from "@/src/business/components/LookSwitch";
import MotionButton from "@/src/business/components/MotionButton";
import SceneTag from "@/src/business/components/SceneTag";
import type { MarketplacePlanKey } from "@/src/business/constants/plans";
import { LIVING_ROOM, type RoomPiece } from "@/src/business/constants/rooms";
import { useLiveScene } from "@/src/business/hooks/useLiveScene";
import type { LiveScene } from "@/src/business/utils/scene/liveScene";
import type { StageLook } from "@/src/business/utils/stage/looks";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { type ReactNode, useState } from "react";

/** An eighth of a turn for a press of the button. */
const TURN = Math.PI / 4;
const THUMB =
  "bg-stage aria-pressed:border-primary hover:border-foreground/30 focus-visible:ring-ring/50 relative block size-16 cursor-pointer overflow-hidden rounded-lg border transition-colors outline-none focus-visible:ring-3";

export type HeroPiece = RoomPiece & {
  title: string;
  /** The model's page, or its category when the catalog has no such model. */
  href: string;
  cover: string;
  plan?: MarketplacePlanKey;
  author?: string;
};

type HeroSceneProps = {
  pieces: HeroPiece[];
  /** What is written in front of the room. */
  children: ReactNode;
};

async function furnish(scene: LiveScene) {
  const { loadModel } = await import("@/src/business/utils/stage/loadModel");
  scene.compose(LIVING_ROOM);
  await Promise.all(
    LIVING_ROOM.pieces.map(async (piece) =>
      scene.add(
        piece.slug,
        await loadModel(`/demo/${piece.slug}.glb`),
        piece,
        false,
      ),
    ),
  );
}

/** The first screen: a room of catalog models that can be moved around. */
function HeroScene({ pieces, children }: HeroSceneProps) {
  const t = useTranslations("Hero.scene");
  const [look, setLook] = useState<StageLook>("render");
  const { facts, frameRef, hasFailed, hostRef, pick, pickedId, scene, tagRef } =
    useLiveScene({ furnish, firstPick: LIVING_ROOM.pieces[0].slug, look });
  const picked = pieces.find(({ slug }) => slug === pickedId);

  return (
    <div className="bg-stage relative isolate overflow-clip border-b">
      <div
        ref={hostRef}
        aria-hidden
        className={cn(
          "absolute inset-0 touch-pan-y transition-opacity duration-300 select-none",
          !scene && "opacity-0",
        )}
      />

      <div className="pointer-events-none relative container grid gap-x-8 pt-14 lg:min-h-[min(calc(100svh-6rem),52rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="flex min-w-0 flex-col items-start justify-center gap-5 py-6 lg:py-10">
          {children}
        </div>
        <div
          ref={frameRef}
          className="relative -z-10 aspect-4/3 min-w-0 lg:aspect-auto"
        >
          {/* The same room in wires, which the live one then starts from. */}
          <div
            className={cn(
              "bg-stage-wire absolute inset-0 mask-[url(/scenes/living-wire.webp)] mask-contain mask-center mask-no-repeat transition-opacity duration-300",
              (scene || hasFailed) && "opacity-0",
            )}
          />
          {hasFailed && (
            <Image
              src="/scenes/living.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="motion-safe:animate-in motion-safe:fade-in object-contain duration-500"
            />
          )}
        </div>
      </div>

      <div className="bg-surface relative border-t">
        <div className="container flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
          <ul
            aria-label={t("models")}
            className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto p-1 max-md:basis-full"
          >
            {pieces.map(({ cover, href, slug, title }) => {
              const picture = (
                <Image
                  src={cover}
                  alt={title}
                  fill
                  sizes="128px"
                  className="scale-125 object-contain"
                />
              );

              return (
                <li key={slug} className="shrink-0">
                  {/* There is no room to pick it in. */}
                  {hasFailed ? (
                    <Link href={href} title={title} className={THUMB}>
                      {picture}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      aria-pressed={slug === pickedId}
                      title={title}
                      onClick={() => pick(slug)}
                      className={THUMB}
                    >
                      {picture}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {/* It has its place at once: a new row would push the page down. */}
          {!hasFailed && (
            <div
              className="flex items-center gap-2"
              style={{ visibility: scene ? undefined : "hidden" }}
            >
              <LookSwitch look={look} onChange={setLook} />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("reset")}
                title={t("reset")}
                onClick={() => scene?.reset()}
              >
                <Undo2 aria-hidden />
              </Button>
              <MotionButton className="size-10 pointer-coarse:size-11" />
            </div>
          )}
        </div>
      </div>

      {scene && picked && facts && (
        <SceneTag
          ref={tagRef}
          title={picked.title}
          href={picked.href}
          facts={facts}
          plan={picked.plan}
          author={picked.author}
          onTurn={() => scene.turn(picked.slug, TURN)}
        />
      )}
    </div>
  );
}

export default HeroScene;
