/** A server action that could not be reached ends like one that failed. */
export async function settleAction<T extends { ok: boolean }>(
  action: Promise<T>,
): Promise<T | { ok: false; error: "generic" }> {
  try {
    return await action;
  } catch {
    return { ok: false, error: "generic" };
  }
}
