/**
 * Follower counts read straight from an official account API (TikTok, and optionally Instagram).
 * Pure rules only: no network, database or secrets, so they are safe to test and to import anywhere.
 */
import { isValidInstagramFollowers } from "./instagram";
import { INSTAGRAM_SYNC_USERNAME } from "./instagram-followers";
import { TIKTOK_HANDLE } from "./tiktok";

export type DirectSource = "tiktok" | "instagram_api";

/** Private site_settings rows: not in the public-read key list, so only server code reads them. */
export const DIRECT_SYNC_KEYS: Record<DirectSource, string> = {
  tiktok: "tiktok_follower_sync",
  instagram_api: "instagram_api_follower_sync",
};
/** The only accounts these counts may ever describe. */
export const DIRECT_SYNC_USERNAMES: Record<DirectSource, string> = {
  tiktok: TIKTOK_HANDLE,
  instagram_api: INSTAGRAM_SYNC_USERNAME,
};
/** One provider request at most every ten minutes, shared by all visitors. */
export const DIRECT_REFRESH_MS = 10 * 60 * 1000;
export const DIRECT_RETRY_MAX_MS = 6 * 60 * 60 * 1000;
/** How often an open page asks the site (not the provider) for the cached numbers. */
export const CLIENT_REFETCH_MS = 5 * 60 * 1000;

export type DirectSyncError = "unreachable" | "unauthorised" | "invalid_response" | "wrong_account" | "no_count";
export type DirectOutcome = { ok: true; count: number } | { ok: false; error: DirectSyncError };

export type DirectSyncState = {
  username: string;
  count: number | null;
  synced_at: string | null;
  last_attempt_at: string | null;
  last_error: DirectSyncError | null;
  failures: number;
};

export type PublicFollowerCount = { count: number; checkedAt: string };

const ERRORS = new Set<string>(["unreachable", "unauthorised", "invalid_response", "wrong_account", "no_count"]);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isoOrNull = (v: unknown): string | null => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null);
const sameAccount = (value: unknown, expected: string) =>
  typeof value === "string" && value.trim().replace(/^@/, "").toLowerCase() === expected;

/** TikTok /v2/user/info/ reply: data.user.username (user.info.profile) and follower_count (user.info.stats). */
export function readTikTokFollowers(payload: unknown): DirectOutcome {
  if (!isRecord(payload)) return { ok: false, error: "invalid_response" };
  const error = payload["error"];
  if (isRecord(error) && typeof error["code"] === "string" && error["code"] !== "ok") {
    return { ok: false, error: /scope|access_token|permission/i.test(error["code"]) ? "unauthorised" : "invalid_response" };
  }
  const data = payload["data"];
  const user = isRecord(data) ? data["user"] : undefined;
  if (!isRecord(user) || typeof user["username"] !== "string") return { ok: false, error: "invalid_response" };
  if (!sameAccount(user["username"], DIRECT_SYNC_USERNAMES.tiktok)) return { ok: false, error: "wrong_account" };
  const count = user["follower_count"];
  return isValidInstagramFollowers(count) ? { ok: true, count } : { ok: false, error: "no_count" };
}

/** Instagram professional account reply: top-level username and followers_count. */
export function readInstagramApiFollowers(payload: unknown): DirectOutcome {
  if (!isRecord(payload) || typeof payload["username"] !== "string") return { ok: false, error: "invalid_response" };
  if (!sameAccount(payload["username"], DIRECT_SYNC_USERNAMES.instagram_api)) return { ok: false, error: "wrong_account" };
  const count = payload["followers_count"];
  return isValidInstagramFollowers(count) ? { ok: true, count } : { ok: false, error: "no_count" };
}

/** The handle of a plain https TikTok profile link, lower-cased and without the @; null for anything else. */
export function tiktokUsername(profileUrl: string): string | null {
  try {
    const url = new URL(profileUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.hostname !== "tiktok.com" && url.hostname !== "www.tiktok.com") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const first = parts[0];
    return parts.length === 1 && first?.startsWith("@") && first.length > 1 ? first.slice(1).toLowerCase() : null;
  } catch {
    return null;
  }
}

export function parseDirectState(value: unknown): DirectSyncState | null {
  if (!isRecord(value)) return null;
  const failures = value["failures"];
  const error = value["last_error"];
  return {
    username: typeof value["username"] === "string" ? value["username"] : "",
    count: isValidInstagramFollowers(value["count"]) ? value["count"] : null,
    synced_at: isoOrNull(value["synced_at"]),
    last_attempt_at: isoOrNull(value["last_attempt_at"]),
    last_error: typeof error === "string" && ERRORS.has(error) ? (error as DirectSyncError) : null,
    failures: typeof failures === "number" && Number.isSafeInteger(failures) && failures > 0 ? failures : 0,
  };
}

/** Ten minutes after a good check; after failures 10, 20, 40 minutes and so on, up to six hours. */
export function directNextCheckAt(state: DirectSyncState): number {
  if (!state.last_attempt_at) return 0;
  const wait = state.failures > 0
    ? Math.min(DIRECT_RETRY_MAX_MS, DIRECT_REFRESH_MS * 2 ** Math.min(state.failures - 1, 10))
    : DIRECT_REFRESH_MS;
  return Date.parse(state.last_attempt_at) + wait;
}

export type DirectSyncStore = {
  read(): Promise<DirectSyncState | null>;
  /** Marks a check as started; false when another visit's check got there first. */
  claim(previous: DirectSyncState | null, next: DirectSyncState): Promise<boolean>;
  finish(next: DirectSyncState): Promise<void>;
};
export type DirectFetcher = () => Promise<DirectOutcome>;

const EMPTY: DirectSyncState = { username: "", count: null, synced_at: null, last_attempt_at: null, last_error: null, failures: 0 };

/** One provider request at most per due check, however many visitors arrive together. */
export async function runDirectSync(store: DirectSyncStore, fetcher: DirectFetcher, username: string, now: number): Promise<DirectSyncState | null> {
  const state = await store.read();
  if (state && now < directNextCheckAt(state)) return state;
  const nowIso = new Date(now).toISOString();
  const claimed: DirectSyncState = { ...(state ?? EMPTY), last_attempt_at: nowIso };
  if (!(await store.claim(state, claimed))) return state;
  let outcome: DirectOutcome;
  try {
    outcome = await fetcher();
  } catch {
    outcome = { ok: false, error: "unreachable" };
  }
  const next: DirectSyncState = outcome.ok
    ? { username, count: outcome.count, synced_at: nowIso, last_attempt_at: nowIso, last_error: null, failures: 0 }
    // A failed check never changes the last good count.
    : { ...claimed, last_error: outcome.error, failures: claimed.failures + 1 };
  await store.finish(next);
  return next;
}

/** The last good count, only for the expected account and only while the site links to that same profile. */
export function directFollowerCount(state: DirectSyncState | null, expectedUsername: string, siteUsername: string | null): PublicFollowerCount | null {
  if (!state || state.count === null || !state.synced_at) return null;
  if (state.username !== expectedUsername || siteUsername !== expectedUsername) return null;
  return { count: state.count, checkedAt: state.synced_at };
}

/** With two Instagram sources, the more recently confirmed number wins. */
export function newestCount(...counts: (PublicFollowerCount | null)[]): PublicFollowerCount | null {
  let best: PublicFollowerCount | null = null;
  for (const c of counts) if (c && (!best || Date.parse(c.checkedAt) > Date.parse(best.checkedAt))) best = c;
  return best;
}

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });

/** Says when the site last confirmed the number; never claims the count is live. */
export function freshnessLabel(checkedAt: string, now: number): string {
  const at = Date.parse(checkedAt);
  if (Number.isNaN(at)) return "";
  const minutes = Math.max(0, Math.floor((now - at) / 60_000));
  if (minutes < 2) return "checked just now";
  if (minutes < 60) return `checked ${minutes} min ago`;
  if (minutes < 24 * 60) return `checked ${Math.floor(minutes / 60)} h ago`;
  return `checked ${dayMonth.format(new Date(at))}`;
}
