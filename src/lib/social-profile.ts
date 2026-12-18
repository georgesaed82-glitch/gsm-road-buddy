/** Invalid CMS text must never break a public page or become a non-HTTPS follow link. */
export function safeProfileUrl(value: string, fallback: string): string {
  try {
    const parsed = new URL(value);
    const expected = new URL(fallback);
    if (parsed.protocol === "https:" && parsed.hostname === expected.hostname && !parsed.username && !parsed.password && parsed.pathname !== "/") return value;
  } catch { /* Use the confirmed profile below. */ }
  return fallback;
}
