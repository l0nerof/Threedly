import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our own theme names from globals.css. Without them a later class, such as
// shadow-none, does not replace them.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["blob"],
      shadow: ["glow"],
      "inset-shadow": ["puff", "pressed", "lip", "lip-pressed"],
      ease: ["spring"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
