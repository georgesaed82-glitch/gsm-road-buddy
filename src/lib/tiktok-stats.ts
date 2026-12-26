/**
 * TikTok figures for the public showcase. Pure rules only.
 * Three different things that are never merged: account figures (followers, likes),
 * paid subscribers (owner-entered: TikTok's API does not provide it) and per-post TikTok views.
 */
import { isValidInstagramFollowers as isCount } from "./instagram";
import { DIRECT_REFRESH_MS, DIRECT_RETRY_MAX_MS, freshnessLabel, type DirectSyncError, type PublicFollowerCount } from "./social-followers";
import { TIKTOK_HANDLE } from "./tiktok";

/** The owner's own subscription link, exactly as supplied. */
export const TIKTOK_SUBSCRIBE_URL = "https://vm.tiktok.com/ZN9me6qKUdmYa-GBLdn/";

/** Figures read from the owner's screenshots of @gsm.drivingschool. Shown as rounded there, so kept as shown. */
export const TIKTOK_SNAPSHOT = { asOf: "2026-12-25", followers: "13.6K", likes: "63.5K", paidSubscribers: 3 } as const;

/** A dated account-level figure. It is not tied to a post id because the cover could not be matched with certainty. */
export const PINNED_ROUNDABOUTS_STAT = { label: "Pinned roundabouts video", views: "375.8K", asOf: "2026-12-25" } as const;

export const TIKTOK_VIDEO_SYNC_KEY = "tiktok_video_sync";

const exact = new Intl.NumberFormat("en-GB");
const dayMonthYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isoOrNull = (v: unknown): string | null => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null);

export function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const at = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === value;
}

/** "As of 25 Dec 2026". */
export function asOfLabel(date: string): string {
  return isDateOnly(date) ? `As of ${dayMonthYear.format(new Date(`${date}T00:00:00Z`))}` : "";
}

/** The owner's saved number and date when both are valid; otherwise the dated screenshot figure. */
export function resolvePaidSubscribers(saved: { tiktok_paid_subscribers?: unknown; tiktok_paid_subscribers_date?: unknown }): { count: number; asOf: string } {
  const count = saved.tiktok_paid_subscribers;
  const date = saved.tiktok_paid_subscribers_date;
  return isCount(count) && isDateOnly(date) ? { count, asOf: date } : { count: TIKTOK_SNAPSHOT.paidSubscribers, asOf: TIKTOK_SNAPSHOT.asOf };
}

export type TikTokStat = { key: "followers" | "likes" | "paid-subscribers"; label: string; value: string; note: string; source: "checked" | "snapshot" | "owner" };

/**
 * The stats row. A number confirmed from the verified account always replaces the screenshot figure,
 * whether higher or lower. Any other handle gets no figures at all.
 */
export function tiktokStats(input: {
  siteHandle: string | null;
  followers: PublicFollowerCount | null | undefined;
  likes: PublicFollowerCount | null | undefined;
  social: { tiktok_paid_subscribers?: unknown; tiktok_paid_subscribers_date?: unknown };
  now: number;
}): TikTokStat[] {
  if (input.siteHandle !== TIKTOK_HANDLE) return [];
  const snapshotNote = asOfLabel(TIKTOK_SNAPSHOT.asOf);
  const account = (key: "followers" | "likes", label: string, live: PublicFollowerCount | null | undefined, snapshot: string): TikTokStat =>
    live
      ? { key, label, value: exact.format(live.count), note: freshnessLabel(live.checkedAt, input.now), source: "checked" }
      : { key, label, value: snapshot, note: snapshotNote, source: "snapshot" };
  const paid = resolvePaidSubscribers(input.social);
  return [
    account("followers", "Followers", input.followers, TIKTOK_SNAPSHOT.followers),
    account("likes", "Likes", input.likes, TIKTOK_SNAPSHOT.likes),
    { key: "paid-subscribers", label: "Paid subscribers", value: exact.format(paid.count), note: asOfLabel(paid.asOf), source: "owner" },
  ];
}

/* ---------- Per-post TikTok views from the official API ---------- */

export type TikTokVideoOutcome = { ok: true; likes: number | null; views: Record<string, number> } | { ok: false; error: DirectSyncError };

/** /v2/user/info/ reply: the account must be @gsm.drivingschool; likes_count is optional. */
export function readTikTokAccount(payload: unknown): { ok: true; likes: number | null } | { ok: false; error: DirectSyncError } {
  if (!isRecord(payload)) return { ok: false, error: "invalid_response" };
  const error = payload["error"];
  if (isRecord(error) && typeof error["code"] === "string" && error["code"] !== "ok") {
    return { ok: false, error: /scope|access_token|permission/i.test(error["code"]) ? "unauthorised" : "invalid_response" };
  }
  const data = payload["data"];
  const user = isRecord(data) ? data["user"] : undefined;
  if (!isRecord(user) || typeof user["username"] !== "string") return { ok: false, error: "invalid_response" };
  if (user["username"].trim().replace(/^@/, "").toLowerCase() !== TIKTOK_HANDLE) return { ok: false, error: "wrong_account" };
  const likes = user["likes_count"];
  return { ok: true, likes: isCount(likes) ? likes : null };
}

/** /v2/video/query/ reply: view_count for the ids we asked about only. Unknown ids and bad numbers are dropped. */
export function readTikTokVideoViews(payload: unknown, allowedIds: readonly string[]): Record<string, number> | null {
  if (!isRecord(payload)) return null;
  const error = payload["error"];
  if (isRecord(error) && typeof error["code"] === "string" && error["code"] !== "ok") return null;
  const data = payload["data"];
  const videos = isRecord(data) ? data["videos"] : undefined;
  if (!Array.isArray(videos)) return null;
  const allowed = new Set(allowedIds);
  const views: Record<string, number> = {};
  for (const v of videos) {
    if (!isRecord(v)) continue;
    const id = v["id"];
    const count = v["view_count"];
    if (typeof id === "string" && allowed.has(id) && isCount(count)) views[id] = count;
  }
  return views;
}

export type TikTokVideoSyncState = {
  username: string;
  likes: number | null;
  views: Record<string, number>;
  synced_at: string | null;
  last_attempt_at: string | null;
  last_error: DirectSyncError | null;
  failures: number;
};

export function parseTikTokVideoState(value: unknown): TikTokVideoSyncState | null {
  if (!isRecord(value)) return null;
  const views: Record<string, number> = {};
  if (isRecord(value["views"])) for (const [id, n] of Object.entries(value["views"])) if (/^\d{5,25}$/.test(id) && isCount(n)) views[id] = n;
  const failures = value["failures"];
  const error = value["last_error"];
  return {
    username: typeof value["username"] === "string" ? value["username"] : "",
    likes: isCount(value["likes"]) ? value["likes"] : null,
    views,
    synced_at: isoOrNull(value["synced_at"]),
    last_attempt_at: isoOrNull(value["last_attempt_at"]),
    last_error: typeof error === "string" ? (error as DirectSyncError) : null,
    failures: typeof failures === "number" && Number.isSafeInteger(failures) && failures > 0 ? failures : 0,
  };
}

export type TikTokVideoSyncStore = {
  read(): Promise<TikTokVideoSyncState | null>;
  claim(previous: TikTokVideoSyncState | null, next: TikTokVideoSyncState): Promise<boolean>;
  finish(next: TikTokVideoSyncState): Promise<void>;
};

const EMPTY: TikTokVideoSyncState = { username: "", likes: null, views: {}, synced_at: null, last_attempt_at: null, last_error: null, failures: 0 };

function nextCheckAt(state: TikTokVideoSyncState): number {
  if (!state.last_attempt_at) return 0;
  const wait = state.failures > 0 ? Math.min(DIRECT_RETRY_MAX_MS, DIRECT_REFRESH_MS * 2 ** Math.min(state.failures - 1, 10)) : DIRECT_REFRESH_MS;
  return Date.parse(state.last_attempt_at) + wait;
}

/** One provider check at most every ten minutes, shared by all visitors; failures keep the last good figures. */
export async function runTikTokVideoSync(store: TikTokVideoSyncStore, fetcher: () => Promise<TikTokVideoOutcome>, now: number): Promise<TikTokVideoSyncState | null> {
  const state = await store.read();
  if (state && now < nextCheckAt(state)) return state;
  const nowIso = new Date(now).toISOString();
  const claimed: TikTokVideoSyncState = { ...(state ?? EMPTY), last_attempt_at: nowIso };
  if (!(await store.claim(state, claimed))) return state;
  let outcome: TikTokVideoOutcome;
  try { outcome = await fetcher(); } catch { outcome = { ok: false, error: "unreachable" }; }
  const next: TikTokVideoSyncState = outcome.ok
    ? { username: TIKTOK_HANDLE, likes: outcome.likes, views: outcome.views, synced_at: nowIso, last_attempt_at: nowIso, last_error: null, failures: 0 }
    : { ...claimed, last_error: outcome.error, failures: claimed.failures + 1 };
  await store.finish(next);
  return next;
}

export type TikTokVideoStats = { likes: PublicFollowerCount | null; views: Record<string, number>; checkedAt: string };

/** Figures only for the verified account, and only while the site links to that same profile. */
export function publicTikTokVideoStats(state: TikTokVideoSyncState | null, siteUsername: string | null): TikTokVideoStats | null {
  if (!state || !state.synced_at || state.username !== TIKTOK_HANDLE || siteUsername !== TIKTOK_HANDLE) return null;
  return { likes: state.likes === null ? null : { count: state.likes, checkedAt: state.synced_at }, views: state.views, checkedAt: state.synced_at };
}

/** Most-viewed first when real figures exist; posts without a figure keep their curated order after them. */
export function rankByViews<T extends { id: string }>(videos: T[], views: Record<string, number> | null | undefined): T[] {
  if (!views) return videos;
  return videos
    .map((video, index) => ({ video, index, count: views[video.id] }))
    .sort((a, b) => (a.count === undefined ? (b.count === undefined ? a.index - b.index : 1) : b.count === undefined ? -1 : b.count - a.count || a.index - b.index))
    .map((x) => x.video);
}

export const formatExact = (n: number) => exact.format(n);
