"use client";

import RenderRegion from "@/src/business/components/RenderRegion";
import { usePathname } from "@/src/i18n/routing";

/** A room of its own for every page: public/scenes. */
const ROOMS: Partial<Record<string, string>> = {
  "/login": "study",
  "/signup": "dining",
};
const OTHER_ROOM = "lounge";

function AuthRoom() {
  const room = ROOMS[usePathname()] ?? OTHER_ROOM;

  return (
    <RenderRegion
      key={room}
      scene={room}
      sizes="(min-width: 1024px) 1200px, 1000px"
      regionClassName="h-3/5 w-2/5 lg:h-2/5 lg:w-1/2"
      isRoaming
      isPriority
      className="motion-safe:animate-in motion-safe:fade-in absolute inset-0 -z-10 duration-500 lg:bottom-40"
    />
  );
}

export default AuthRoom;
