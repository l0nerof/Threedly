import { DROP_AREA } from "./FileDrop";

/** A cover, or a model that waits to become one, beside what is done with it. */
export const COVER_ROOM = "flex flex-col gap-5 md:flex-row md:items-center";

/** The cover's side of the room. */
export const COVER_PLACE =
  "flex w-full max-w-112 shrink-0 flex-col items-center gap-3 md:w-1/2";

/** Square and in a rim of clay, as the picture of a card in the catalog. */
export const COVER_FRAME = `bg-muted border-surface-elevated ring-border relative aspect-square w-full overflow-hidden rounded-4xl border-6 shadow-sm ring-1 sm:border-8 ${DROP_AREA}`;
