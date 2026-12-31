/** The database counts downloads by calendar months in UTC. */
export function downloadsMonth(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  return {
    start: new Date(Date.UTC(year, month, 1)),
    /** The count starts anew then. */
    end: new Date(Date.UTC(year, month + 1, 1)),
  };
}
