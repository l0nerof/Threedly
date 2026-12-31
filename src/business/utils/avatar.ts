/** "demo_creator" → "DC". Empty for a username of underscores only. */
export function avatarInitials(username: string): string {
  return username
    .split("_")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
