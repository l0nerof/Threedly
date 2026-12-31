/** More of them than this would be too narrow to count. */
const MARKS_MAX = 25;

/** A month's downloads as a row of marks: how many of them, and used up. */
export function downloadMarks(left: number, limit: number) {
  const count = Math.min(limit, MARKS_MAX);
  // A mark is several downloads then, and is used up with the last of them.
  return { count, used: Math.floor(((limit - left) * count) / limit) };
}
