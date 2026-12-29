/** The four clays as pale tones that take ink text (deep in the dark theme). */
export const CLAY_TONES = [
  "bg-tone-red",
  "bg-tone-blue",
  "bg-tone-yellow",
  "bg-tone-green",
];

/** The four clays themselves. Pebbles take the text colour. */
export const PEBBLE_CLAYS = [
  "text-chart-1",
  "text-chart-2",
  "text-chart-3",
  "text-chart-4",
];

/** The same tones in the dark theme only, for the wells of model pictures. */
export const DARK_CLAY_WELLS = [
  "dark:bg-tone-red",
  "dark:bg-tone-blue",
  "dark:bg-tone-yellow",
  "dark:bg-tone-green",
];

/** A card that is one link: it lifts under the pointer. */
export const CARD_LIFT = [
  "ease-spring has-[a:focus-visible]:ring-ring/50 transition-[translate,scale,box-shadow] duration-500 hover:shadow-lg has-[a:active]:duration-100 has-[a:active]:ease-out has-[a:focus-visible]:ring-[3px] motion-safe:hover:-translate-y-1.5 motion-safe:has-[a:active]:scale-98",
  // Reaches below the card, so that a lift does not drop the pointer.
  "before:absolute before:inset-x-6 before:top-full before:h-2",
];

/** Its link: the overlay takes the whole card. Its buttons lie above, on z-20. */
export const CARD_LINK =
  "outline-hidden after:absolute after:inset-0 after:z-10 after:rounded-[inherit]";

/** Clay furniture: the shapes are in `utils/clay/figures.ts`. */
export type ClayFigure =
  | "arc-lamp"
  | "armchair"
  | "cloud-sofa"
  | "coffee-table"
  | "lounge-chair"
  | "nested-tables"
  | "sofa"
  | "table-lamp";

export type CategoryClay = {
  /** Stands on the turntable of the home page. */
  figure: ClayFigure;
  /** On the category's tile. */
  tileFigure: ClayFigure;
  tone: string;
  /** The figures' clay in the light theme: `--chart-1` to `--chart-4`. */
  color: string;
};

/** On the turntable when the categories cannot be read. */
export const DEFAULT_CLAY: CategoryClay = {
  figure: "sofa",
  tileFigure: "cloud-sofa",
  tone: "bg-tone-red",
  color: "#d24e3e",
};

/** The categories, by slug, that have figures. */
export const CATEGORY_CLAYS: Record<string, CategoryClay | undefined> = {
  sofas: DEFAULT_CLAY,
  chairs: {
    figure: "armchair",
    tileFigure: "lounge-chair",
    tone: "bg-tone-blue",
    color: "#3664be",
  },
  tables: {
    figure: "nested-tables",
    tileFigure: "coffee-table",
    tone: "bg-tone-yellow",
    color: "#eab532",
  },
  lighting: {
    figure: "table-lamp",
    tileFigure: "arc-lamp",
    tone: "bg-tone-green",
    color: "#389560",
  },
};

/** Every figure in the dark theme: cream clay on the deep tones. */
export const DARK_FIGURE_COLOR = "#f1e7ce";
