/**
 * A window event: the settings form sends what it has just saved to the header
 * and the profile sidebar, which read the profile only once.
 */
export const PROFILE_UPDATED_EVENT = "profile-updated";

export type ProfileUpdatedDetail = {
  avatarPath?: string | null;
  username?: string;
};
