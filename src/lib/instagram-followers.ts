/**
 * Automatic Instagram follower count, read from the owner's Behold JSON feed.
 * Pure rules only: no network, database or secrets, so they are safe to test and to import anywhere.
 */
import { isValidInstagramFollowers } from "./instagram";

/** The only account the automatic count may ever describe. */
export const INSTAGRAM_SYNC_USERNAME = "gsm_driving_school_";
/** Private site_settings row: not in the public-read key list, so only server code reads it. */
export const FOLLOWER_SYNC_KEY = "instagram_follower_sync";
export const FOLLOWER_REFRESH_MS = 6 * 60 * 60 * 1000;
export const FOLLOWER_RETRY_BASE_MS = 15 * 60 * 1000;

export type FollowerSyncError = "invalid_url" | "unreachable" | "not_found" | "invalid_response" | "wrong_account" | "no_count" | "profile_mismatch";

export const FOLLOWER_SYNC_MESSAGES: Record<FollowerSyncError, string> = {
  invalid_url: "Enter the feed URL exactly as Behold shows it, for example https://feeds.behold.so/AbC123xyz.",
  unreachable: "Behold could not be reached. The last good count stays in place and the check is retried automatically.",
  not_found: "Behold has no feed at that address. Copy the feed URL again from your Behold dashboard.",
  invalid_response: "Behold's reply could not be read as a feed.",
  wrong_account: "That feed belongs to a different Instagram account, not @gsm_driving_school_.",
  no_count: "The feed did not include a follower count for this account.",
  profile_mismatch: "The site's Instagram URL is not @gsm_driving_school_, so the automatic count is not shown.",
};

export type FollowerSyncState = {
  feed_id: string;
  username: string;
  count: number | null;
  synced_at: string | null;
  last_attempt_at: string | null;
  last_error: FollowerSyncError | null;
  failures: number;
};

const FEED_URL = /^https:\/\/feeds\.behold\.so\/([A-Za-z0-9]{6,64})$/;
const FEED_ID = /^[A-Za-z0-9]{6,64}$/;

/** Accepts only https://feeds.behold.so/<id>: no port, credentials, query, fragment, extra path or other host. */
export function parseBeholdFeedUrl(input: unknown): string | null {
  if (typeof input !== "string") return null;
  return FEED_URL.exec(input.trim())?.[1] ?? null;
}

export function beholdFeedUrl(feedId: string): string {
  if (!FEED_ID.test(feedId)) throw new Error("Invalid feed id");
  return `https://feeds.behold.so/${feedId}`;
}

/** The handle of a plain https Instagram profile link, lower-cased; null for anything else. */
export function instagramUsername(profileUrl: string): string | null {
  try {
    const url = new URL(profileUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.hostname !== "instagram.com" && url.hostname !== "www.instagram.com") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    const first = parts[0];
    return parts.length === 1 && first ? first.toLowerCase() : null;
  } catch {
    return null;
  }
}

/** Reads only the top-level username and followersCount; posts and every other field are ignored. */
export function readBeholdFollowers(payload: unknown): { ok: true; count: number } | { ok: false; error: FollowerSyncError } {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return { ok: false, error: "invalid_response" };
  const feed = payload as Record<string, unknown>;
  const username = feed["username"];
  if (typeof username !== "string") return { ok: false, error: "invalid_response" };
  if (username.trim().toLowerCase() !== INSTAGRAM_SYNC_USERNAME) return { ok: false, error: "wrong_account" };
  const count = feed["followersCount"];
  if (!isValidInstagramFollowers(count)) return { ok: false, error: "no_count" };
  return { ok: true, count };
}

const ERRORS = new Set<string>(Object.keys(FOLLOWER_SYNC_MESSAGES));
const isoOrNull = (v: unknown): string | null => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null);

export function parseSyncState(value: unknown): FollowerSyncState | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const feedId = v["feed_id"];
  if (typeof feedId !== "string" || !FEED_ID.test(feedId)) return null;
  const failures = v["failures"];
  const error = v["last_error"];
  return {
    feed_id: feedId,
    username: typeof v["username"] === "string" ? v["username"] : "",
    count: isValidInstagramFollowers(v["count"]) ? v["count"] : null,
    synced_at: isoOrNull(v["synced_at"]),
    last_attempt_at: isoOrNull(v["last_attempt_at"]),
    last_error: typeof error === "string" && ERRORS.has(error) ? (error as FollowerSyncError) : null,
    failures: typeof failures === "number" && Number.isSafeInteger(failures) && failures > 0 ? failures : 0,
  };
}

/** Six hours after a good check; after failures 15 min, 30 min, 1 h, 2 h, 4 h, then every six hours. */
export function nextCheckAt(state: FollowerSyncState): number {
  if (!state.last_attempt_at) return 0;
  const wait = state.failures > 0
    ? Math.min(FOLLOWER_REFRESH_MS, FOLLOWER_RETRY_BASE_MS * 2 ** Math.min(state.failures - 1, 10))
    : FOLLOWER_REFRESH_MS;
  return Date.parse(state.last_attempt_at) + wait;
}

export function isCheckDue(state: FollowerSyncState, now: number): boolean {
  return now >= nextCheckAt(state);
}

/** The last good synced count, only for the GSM account and only while the site links to that same profile. */
export function syncedFollowerCount(state: FollowerSyncState | null, siteProfileUrl: string): number | null {
  if (!state || state.count === null || !state.synced_at) return null;
  if (state.username !== INSTAGRAM_SYNC_USERNAME) return null;
  if (instagramUsername(siteProfileUrl) !== INSTAGRAM_SYNC_USERNAME) return null;
  return state.count;
}

export type FollowerSyncStore = {
  read(): Promise<FollowerSyncState | null>;
  /** Marks a check as started; false when another visit's check got there first. */
  claim(previous: FollowerSyncState, next: FollowerSyncState): Promise<boolean>;
  /** Stores the outcome, unless the feed was replaced or removed meanwhile. */
  finish(next: FollowerSyncState): Promise<void>;
};
export type FollowerFetcher = (feedId: string) => Promise<{ ok: true; count: number } | { ok: false; error: FollowerSyncError }>;

export function withOutcome(state: FollowerSyncState, outcome: Awaited<ReturnType<FollowerFetcher>>, nowIso: string): FollowerSyncState {
  return outcome.ok
    ? { ...state, username: INSTAGRAM_SYNC_USERNAME, count: outcome.count, synced_at: nowIso, last_attempt_at: nowIso, last_error: null, failures: 0 }
    // A failed check never changes the last good count.
    : { ...state, last_attempt_at: nowIso, last_error: outcome.error, failures: state.failures + 1 };
}

/** One provider request at most per due check, however many visitors arrive together. */
export async function runFollowerSync(store: FollowerSyncStore, fetcher: FollowerFetcher, now: number, force = false): Promise<FollowerSyncState | null> {
  const state = await store.read();
  if (!state) return null;
  if (!force && !isCheckDue(state, now)) return state;
  const nowIso = new Date(now).toISOString();
  const claimed: FollowerSyncState = { ...state, last_attempt_at: nowIso };
  if (!(await store.claim(state, claimed))) return state;
  let outcome: Awaited<ReturnType<FollowerFetcher>>;
  try {
    outcome = await fetcher(state.feed_id);
  } catch {
    outcome = { ok: false, error: "unreachable" };
  }
  const next = withOutcome(claimed, outcome, nowIso);
  await store.finish(next);
  return next;
}
