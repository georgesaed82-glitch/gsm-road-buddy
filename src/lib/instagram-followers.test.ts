import { describe, expect, it, vi } from "vitest";
import { createBeholdFetcher } from "./instagram-followers.server";
import {
  FOLLOWER_REFRESH_MS,
  FOLLOWER_RETRY_BASE_MS,
  beholdFeedUrl,
  instagramUsername,
  isCheckDue,
  nextCheckAt,
  parseBeholdFeedUrl,
  parseSyncState,
  readBeholdFollowers,
  runFollowerSync,
  syncedFollowerCount,
  type FollowerFetcher,
  type FollowerSyncState,
  type FollowerSyncStore,
} from "./instagram-followers";
import { INSTAGRAM_PROFILE_URL, resolveInstagramFollowers } from "./instagram";

const T0 = Date.parse("2026-12-18T12:00:00.000Z");
const good = (count: number, at = T0): FollowerSyncState => ({
  feed_id: "AbC123xyz9", username: "gsm_driving_school_", count,
  synced_at: new Date(at).toISOString(), last_attempt_at: new Date(at).toISOString(), last_error: null, failures: 0,
});

function memoryStore(initial: FollowerSyncState | null) {
  let state = initial;
  const store: FollowerSyncStore = {
    read: async () => state,
    claim: async (previous, next) => {
      if (!state || state.last_attempt_at !== previous.last_attempt_at) return false;
      state = next;
      return true;
    },
    finish: async (next) => { if (state?.feed_id === next.feed_id) state = next; },
  };
  return { store, get: () => state };
}
/** What visitors see: the synced count when valid, else only an explicitly saved manual number. */
const shown = (state: FollowerSyncState | null, manual?: number, profile = INSTAGRAM_PROFILE_URL) =>
  syncedFollowerCount(state, profile) ?? resolveInstagramFollowers(manual);

describe("Behold feed URL", () => {
  it("accepts only the exact https feeds.behold.so/<id> form", () => {
    expect(parseBeholdFeedUrl(" https://feeds.behold.so/AbC123xyz9 ")).toBe("AbC123xyz9");
    for (const bad of [
      "http://feeds.behold.so/AbC123xyz9", "https://feeds.behold.so:8443/AbC123xyz9", "https://user:pw@feeds.behold.so/AbC123xyz9",
      "https://feeds.behold.so/AbC123xyz9?x=1", "https://feeds.behold.so/AbC123xyz9#a", "https://feeds.behold.so/AbC123xyz9/extra",
      "https://feeds.behold.so/", "https://feeds.behold.so.evil.com/AbC123xyz9", "https://evil.com/feeds.behold.so/AbC123xyz9",
      "https://behold.so/AbC123xyz9", "https://feeds.behold.so/../x", "https://feeds.behold.so/a%2Fb123", "AbC123xyz9", "", null, 5,
    ]) expect(parseBeholdFeedUrl(bad)).toBeNull();
    expect(beholdFeedUrl("AbC123xyz9")).toBe("https://feeds.behold.so/AbC123xyz9");
    expect(() => beholdFeedUrl("a/b")).toThrow();
  });
});

describe("Behold feed reply", () => {
  it("returns the count for @gsm_driving_school_, including zero", () => {
    expect(readBeholdFollowers({ username: "gsm_driving_school_", followersCount: 7450, posts: [{ id: "1" }] })).toEqual({ ok: true, count: 7450 });
    expect(readBeholdFollowers({ username: "GSM_Driving_School_", followersCount: 0 })).toEqual({ ok: true, count: 0 });
  });
  it("rejects another account, a missing or unsafe count and non-feed replies", () => {
    expect(readBeholdFollowers({ username: "someone_else", followersCount: 99999 })).toEqual({ ok: false, error: "wrong_account" });
    for (const count of [-1, 1.5, "7500", null, undefined, Number.MAX_SAFE_INTEGER + 1])
      expect(readBeholdFollowers({ username: "gsm_driving_school_", followersCount: count })).toEqual({ ok: false, error: "no_count" });
    for (const payload of [null, [], "text", { followersCount: 5 }]) expect(readBeholdFollowers(payload)).toEqual({ ok: false, error: "invalid_response" });
  });
});

describe("Behold request", () => {
  const reply = (body: unknown, status = 200) => vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status })) as unknown as typeof fetch;
  it("makes one read-only GET to the fixed host and refuses redirects", async () => {
    const fetchImpl = reply({ username: "gsm_driving_school_", followersCount: 7501 });
    expect(await createBeholdFetcher(fetchImpl)("AbC123xyz9")).toEqual({ ok: true, count: 7501 });
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://feeds.behold.so/AbC123xyz9");
    expect(init.method).toBe("GET");
    expect(init.redirect).toBe("manual");
    expect(await createBeholdFetcher(reply("", 302))("AbC123xyz9")).toEqual({ ok: false, error: "unreachable" });
  });
  it("maps a missing feed, server error, bad JSON and network failure to safe errors", async () => {
    expect(await createBeholdFetcher(reply({ error: "x" }, 404))("AbC123xyz9")).toEqual({ ok: false, error: "not_found" });
    expect(await createBeholdFetcher(reply("oops", 500))("AbC123xyz9")).toEqual({ ok: false, error: "unreachable" });
    expect(await createBeholdFetcher(reply("<html>"))("AbC123xyz9")).toEqual({ ok: false, error: "invalid_response" });
    const down = vi.fn(async () => { throw new Error("network"); }) as unknown as typeof fetch;
    expect(await createBeholdFetcher(down)("AbC123xyz9")).toEqual({ ok: false, error: "unreachable" });
  });
});

describe("automatic follower count", () => {
  it("shows no implicit default and only an explicit manual number before the first successful check", () => {
    expect(shown(null)).toBeUndefined();
    expect(shown(null, 7460)).toBe(7460);
    expect(shown({ ...good(0), count: null, synced_at: null })).toBeUndefined();
    expect(shown({ ...good(0), count: null, synced_at: null }, 7460)).toBe(7460);
  });

  it("does not ask the provider again inside six hours", async () => {
    const { store } = memoryStore(good(7450));
    const fetcher = vi.fn<FollowerFetcher>(async () => ({ ok: true, count: 9999 }));
    const state = await runFollowerSync(store, fetcher, T0 + FOLLOWER_REFRESH_MS - 1);
    expect(fetcher).not.toHaveBeenCalled();
    expect(shown(state, 7460)).toBe(7450);
  });

  it("updates automatically after six hours, up or down", async () => {
    const { store, get } = memoryStore(good(7450));
    let t = T0 + FOLLOWER_REFRESH_MS;
    expect(shown(await runFollowerSync(store, async () => ({ ok: true, count: 7512 }), t))).toBe(7512);
    t += FOLLOWER_REFRESH_MS;
    expect(shown(await runFollowerSync(store, async () => ({ ok: true, count: 7390 }), t))).toBe(7390);
    expect(get()?.synced_at).toBe(new Date(t).toISOString());
  });

  it("makes one provider request when many visitors arrive together", async () => {
    const { store } = memoryStore(good(7450));
    const fetcher = vi.fn<FollowerFetcher>(async () => ({ ok: true, count: 7500 }));
    await Promise.all(Array.from({ length: 8 }, () => runFollowerSync(store, fetcher, T0 + FOLLOWER_REFRESH_MS)));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("keeps the last good count on errors and retries with a bounded backoff", async () => {
    const { store, get } = memoryStore(good(7450));
    let t = T0 + FOLLOWER_REFRESH_MS;
    const failing = vi.fn<FollowerFetcher>(async () => { throw new Error("down"); });
    expect(shown(await runFollowerSync(store, failing, t))).toBe(7450);
    expect(get()).toMatchObject({ count: 7450, last_error: "unreachable", failures: 1, synced_at: new Date(T0).toISOString() });
    await runFollowerSync(store, failing, t + FOLLOWER_RETRY_BASE_MS - 1);
    expect(failing).toHaveBeenCalledTimes(1);
    t += FOLLOWER_RETRY_BASE_MS;
    await runFollowerSync(store, failing, t);
    expect(failing).toHaveBeenCalledTimes(2);
    expect(nextCheckAt(get()!) - t).toBe(2 * FOLLOWER_RETRY_BASE_MS);
    expect(nextCheckAt({ ...get()!, failures: 40 }) - t).toBe(FOLLOWER_REFRESH_MS);
    expect(shown(await runFollowerSync(store, async () => ({ ok: true, count: 7466 }), t + FOLLOWER_REFRESH_MS))).toBe(7466);
    expect(get()).toMatchObject({ last_error: null, failures: 0 });
  });

  it("never shows a count from a mismatched account", async () => {
    const { store, get } = memoryStore(good(7450));
    const wrong: FollowerFetcher = async () => readBeholdFollowers({ username: "someone_else", followersCount: 123456 });
    expect(shown(await runFollowerSync(store, wrong, T0 + FOLLOWER_REFRESH_MS))).toBe(7450);
    expect(get()?.last_error).toBe("wrong_account");
    expect(syncedFollowerCount({ ...good(123456), username: "someone_else" }, INSTAGRAM_PROFILE_URL)).toBeNull();
    // The site now links to a different profile: the old synced count does not apply.
    expect(shown(good(7450), undefined, "https://www.instagram.com/another_profile/")).toBeUndefined();
  });

  it("goes back to the manual number once the feed is removed", async () => {
    const { store } = memoryStore(null);
    const fetcher = vi.fn<FollowerFetcher>(async () => ({ ok: true, count: 1 }));
    expect(shown(await runFollowerSync(store, fetcher, T0), 7460)).toBe(7460);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("reads stored state defensively", () => {
    expect(parseSyncState(null)).toBeNull();
    expect(parseSyncState({ feed_id: "https://evil.example/x" })).toBeNull();
    const state = parseSyncState({ feed_id: "AbC123xyz9", username: "gsm_driving_school_", count: -4, synced_at: "nope", failures: -2, last_error: "boom" });
    expect(state).toMatchObject({ count: null, synced_at: null, failures: 0, last_error: null });
    expect(isCheckDue(state!, T0)).toBe(true);
    expect(instagramUsername("https://www.instagram.com/gsm_driving_school_/")).toBe("gsm_driving_school_");
    expect(instagramUsername("http://www.instagram.com/gsm_driving_school_")).toBeNull();
    expect(instagramUsername("https://www.instagram.com/gsm_driving_school_/reels")).toBeNull();
  });
});
