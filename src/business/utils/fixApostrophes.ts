/** SN Pro draws the letter apostrophe (U+02BC) too high, and U+2019 right. */
export function fixApostrophes(text: string): string {
  return text.replaceAll("\u02BC", "\u2019");
}
