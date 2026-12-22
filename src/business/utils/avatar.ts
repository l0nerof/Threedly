const AVATAR_TONES = [
  "bg-tone-red",
  "bg-tone-blue",
  "bg-tone-yellow",
  "bg-tone-green",
];

/** "demo_creator" → "DC". Empty for a username of underscores only. */
export function avatarInitials(username: string): string {
  return username
    .split("_")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** The same clay tone for the same username, everywhere. */
export function avatarTone(username: string): string {
  let hash = 0;
  for (const char of username) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
