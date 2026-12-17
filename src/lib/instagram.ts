/** Confirmed GSM Instagram profile; the site's saved Instagram setting takes priority. */
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/gsm_driving_school_";

/** Use the admin-set Instagram link unless it is blank. */
export function resolveInstagramUrl(stored?: string | null): string {
  const v = (stored ?? "").trim();
  return v || INSTAGRAM_PROFILE_URL;
}
