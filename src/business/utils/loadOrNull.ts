import { unstable_rethrow } from "next/navigation";

/**
 * For a part of a page that the page can do without: null when its data cannot
 * be read, instead of an error page.
 */
export async function loadOrNull<T>(
  name: string,
  data: Promise<T>,
): Promise<T | null> {
  try {
    return await data;
  } catch (error) {
    // Next.js speaks through errors too: a redirect, or a page that reads
    // cookies while it is prerendered.
    unstable_rethrow(error);
    console.error(`Failed to load ${name}`, error);
    return null;
  }
}
