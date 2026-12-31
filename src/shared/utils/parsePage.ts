/** The page number in the address: 1 for none and for what is not a number. */
export function parsePage(value: string | null | undefined): number {
  return Math.max(1, Number.parseInt(value ?? "", 10) || 1);
}
