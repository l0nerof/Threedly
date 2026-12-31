import { DROP_AREA } from "./FileDrop";

/** A cover, or a model that waits to become one, beside what is done with it. */
export const COVER_ROOM = "flex flex-col gap-5 md:flex-row md:items-end";

/** The cover's side of the room. */
export const COVER_PLACE =
  "flex w-full max-w-112 shrink-0 flex-col gap-2 md:w-3/5";

/** Square, as the picture of a card in the catalog. */
export const COVER_FRAME = `bg-studio relative aspect-square w-full overflow-hidden rounded-xl border ${DROP_AREA}`;
