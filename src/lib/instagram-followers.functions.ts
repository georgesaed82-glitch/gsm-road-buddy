import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { verifyAdminPasswordServer } from "./portal-access.functions";
import {
  FOLLOWER_REFRESH_MS,
  FOLLOWER_SYNC_MESSAGES,
  INSTAGRAM_SYNC_USERNAME,
  instagramUsername,
  nextCheckAt,
  parseBeholdFeedUrl,
  runFollowerSync,
  syncedFollowerCount,
  withOutcome,
  type FollowerSyncState,
} from "./instagram-followers";
import {
  createBeholdFetcher,
  followerSyncStore,
  removeFollowerSyncState,
  saveFollowerSyncState,
  siteInstagramProfileUrl,
} from "./instagram-followers.server";

/**
 * Public and read-only: returns nothing but the last good synced number (or null).
 * A visit after the six-hour window triggers one shared refresh; the feed address never leaves the server.
 */
export const getSyncedInstagramFollowers = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ count: number | null }> => {
    try {
      const state = await runFollowerSync(followerSyncStore, createBeholdFetcher(), Date.now());
      if (!state) return { count: null };
      return { count: syncedFollowerCount(state, await siteInstagramProfileUrl()) };
    } catch (error) {
      console.error("Instagram follower sync failed", error instanceof Error ? error.message : "unknown error");
      return { count: null };
    }
  },
);

export type FollowerSyncStatus = {
  configured: boolean;
  feedHint: string | null;
  count: number | null;
  syncedAt: string | null;
  lastAttemptAt: string | null;
  nextCheckAt: string | null;
  error: string | null;
  profileMatches: boolean;
  refreshHours: number;
};

function toStatus(state: FollowerSyncState | null, profileUrl: string): FollowerSyncStatus {
  const profileMatches = instagramUsername(profileUrl) === INSTAGRAM_SYNC_USERNAME;
  const base = { profileMatches, refreshHours: FOLLOWER_REFRESH_MS / 3_600_000 };
  if (!state) return { ...base, configured: false, feedHint: null, count: null, syncedAt: null, lastAttemptAt: null, nextCheckAt: null, error: null };
  return {
    ...base,
    configured: true,
    feedHint: `feeds.behold.so/…${state.feed_id.slice(-4)}`,
    count: state.count,
    syncedAt: state.synced_at,
    lastAttemptAt: state.last_attempt_at,
    nextCheckAt: state.last_attempt_at ? new Date(nextCheckAt(state)).toISOString() : null,
    error: state.last_error ? FOLLOWER_SYNC_MESSAGES[state.last_error] : null,
  };
}

async function requireAdmin() {
  if (!(await verifyAdminPasswordServer())) throw new Error("Unauthorized");
}

export const getFollowerSyncStatus = createServerFn({ method: "GET" }).handler(async (): Promise<FollowerSyncStatus> => {
  await requireAdmin();
  return toStatus(await followerSyncStore.read(), await siteInstagramProfileUrl());
});

type SyncActionResult = { ok: true; status: FollowerSyncStatus } | { ok: false; error: string };

/** Checks the feed first; it is saved only when it returns a valid count for @gsm_driving_school_. */
export const connectFollowerFeed = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ url: z.string().max(200) }).parse(d))
  .handler(async ({ data }): Promise<SyncActionResult> => {
    await requireAdmin();
    const feedId = parseBeholdFeedUrl(data.url);
    if (!feedId) return { ok: false, error: FOLLOWER_SYNC_MESSAGES.invalid_url };
    const profileUrl = await siteInstagramProfileUrl();
    if (instagramUsername(profileUrl) !== INSTAGRAM_SYNC_USERNAME) return { ok: false, error: FOLLOWER_SYNC_MESSAGES.profile_mismatch };
    const outcome = await createBeholdFetcher()(feedId);
    if (!outcome.ok) return { ok: false, error: FOLLOWER_SYNC_MESSAGES[outcome.error] };
    const empty: FollowerSyncState = { feed_id: feedId, username: INSTAGRAM_SYNC_USERNAME, count: null, synced_at: null, last_attempt_at: null, last_error: null, failures: 0 };
    const state = withOutcome(empty, outcome, new Date().toISOString());
    await saveFollowerSyncState(state);
    return { ok: true, status: toStatus(state, profileUrl) };
  });

export const checkFollowerFeedNow = createServerFn({ method: "POST" }).handler(async (): Promise<SyncActionResult> => {
  await requireAdmin();
  const state = await runFollowerSync(followerSyncStore, createBeholdFetcher(), Date.now(), true);
  return { ok: true, status: toStatus(state, await siteInstagramProfileUrl()) };
});

export const removeFollowerFeed = createServerFn({ method: "POST" }).handler(async (): Promise<SyncActionResult> => {
  await requireAdmin();
  await removeFollowerSyncState();
  return { ok: true, status: toStatus(null, await siteInstagramProfileUrl()) };
});
