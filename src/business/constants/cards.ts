/** A card that is one link: its border answers to the pointer and to focus. */
export const CARD =
  "hover:border-foreground/35 hover:bg-surface-elevated has-[a:focus-visible]:ring-ring/50 transition-colors has-[a:focus-visible]:ring-3";

/** Its link: the overlay takes the whole card. Its buttons lie above, on z-20. */
export const CARD_LINK =
  "outline-hidden after:absolute after:inset-0 after:z-10 after:rounded-[inherit]";
