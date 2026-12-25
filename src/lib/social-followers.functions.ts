import { createServerFn } from "@tanstack/react-start";
import { INSTAGRAM_SYNC_USERNAME, instagramUsername, runFollowerSync, syncedFollowerCount } from "./instagram-followers";
import { createBeholdFetcher, followerSyncStore } from "./instagram-followers.server";
import {
  DIRECT_SYNC_USERNAMES,
  directFollowerCount,
  newestCount,
  runDirectSync,
  tiktokUsername,
  type DirectFetcher,
  type DirectSource,
  type PublicFollowerCount,
} from "./social-followers";
import { createInstagramApiFetcher, createTikTokFetcher, directSyncStore, siteSocialProfileUrls } from "./social-followers.server";

export type SocialFollowerCounts = { instagram: PublicFollowerCount | null; tiktok: PublicFollowerCount | null };

async function quietly<T>(name: string, work: () => Promise<T | null>): Promise<T | null> {
  try {
    return await work();
  } catch (error) {
    console.error(`${name} follower count unavailable`, error instanceof Error ? error.message : "unknown error");
    return null;
  }
}

/** No credentials means no provider request, no database read and no number. */
async function direct(source: DirectSource, fetcher: DirectFetcher | null, siteUsername: string | null): Promise<PublicFollowerCount | null> {
  if (!fetcher) return null;
  const expected = DIRECT_SYNC_USERNAMES[source];
  if (siteUsername !== expected) return null;
  const state = await runDirectSync(directSyncStore(source), fetcher, expected, Date.now());
  return directFollowerCount(state, expected, siteUsername);
}

/**
 * Public and read-only: at most a number and the time it was last confirmed for each account.
 * Credentials, feed addresses and provider replies never leave the server.
 */
export const getSocialFollowerCounts = createServerFn({ method: "GET" }).handler(async (): Promise<SocialFollowerCounts> => {
  const urls = await quietly("Social profile", siteSocialProfileUrls);
  if (!urls) return { instagram: null, tiktok: null };
  const instagramName = instagramUsername(urls.instagram);
  const [tiktok, instagramApi, behold] = await Promise.all([
    quietly("TikTok", () => direct("tiktok", createTikTokFetcher(), tiktokUsername(urls.tiktok))),
    quietly("Instagram API", () => direct("instagram_api", createInstagramApiFetcher(), instagramName)),
    quietly("Instagram feed", async () => {
      const state = await runFollowerSync(followerSyncStore, createBeholdFetcher(), Date.now());
      const count = syncedFollowerCount(state, urls.instagram);
      return count !== null && state?.synced_at && instagramName === INSTAGRAM_SYNC_USERNAME ? { count, checkedAt: state.synced_at } : null;
    }),
  ]);
  return { instagram: newestCount(instagramApi, behold), tiktok };
});
