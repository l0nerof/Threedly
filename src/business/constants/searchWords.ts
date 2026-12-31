/**
 * Everyday words for a category, by its slug, that its own names do not begin
 * with: Ukrainian forms such as «стіл» for «Столи», and plain synonyms.
 */
export const CATEGORY_SEARCH_WORDS: Record<string, string | undefined> = {
  "bathroom-sinks": "раковина",
  chairs: "стілець",
  curtains: "фіранки",
  faucets: "кран",
  rugs: "carpet",
  shelves: "полиця shelf",
  sofas: "софа couch",
  tables: "стіл",
  wardrobes: "гардероб closet",
};

/** Words of a search that say nothing about a model. */
export const SKIPPED_SEARCH_WORDS: ReadonlySet<string> = new Set([
  "для",
  "and",
  "for",
  "the",
  "with",
]);
