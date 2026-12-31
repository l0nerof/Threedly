import { DROP_AREA } from "./FileDrop";

/** A cover, or a model that waits to become one, beside what is done with it. */
export const COVER_ROOM = "flex flex-col gap-5 md:flex-row md:items-end";

/** Square, as the picture of a card in the catalog. */
export const COVER_FRAME = `bg-stage relative aspect-square w-full max-w-112 shrink-0 overflow-hidden rounded-xl border md:w-3/5 ${DROP_AREA}`;
