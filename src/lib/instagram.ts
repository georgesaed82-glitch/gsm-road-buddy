/** Confirmed GSM Instagram profile; the site's saved Instagram setting takes priority. */
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/gsm_driving_school_";
export const DEFAULT_INSTAGRAM_FOLLOWERS = 7444;

/** Use the admin-set Instagram link unless it is blank. */
export function resolveInstagramUrl(stored?: string | null): string {
  const v = (stored ?? "").trim();
  return v || INSTAGRAM_PROFILE_URL;
}

export function isValidInstagramFollowers(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/** A manually maintained snapshot; only the confirmed GSM account has a default. */
export function resolveInstagramFollowers(stored: unknown, profileUrl = INSTAGRAM_PROFILE_URL): number | undefined {
  if (isValidInstagramFollowers(stored)) return stored;
  try {
    const profile = new URL(profileUrl);
    const isGsm = profile.protocol === "https:"
      && (profile.hostname === "instagram.com" || profile.hostname === "www.instagram.com")
      && profile.pathname.replace(/\/+$/, "") === "/gsm_driving_school_";
    return isGsm ? DEFAULT_INSTAGRAM_FOLLOWERS : undefined;
  } catch {
    return undefined;
  }
}
