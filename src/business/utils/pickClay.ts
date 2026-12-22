/** The same clay for the same key, everywhere. */
export function pickClay(clays: readonly string[], key: string): string {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return clays[hash % clays.length];
}
