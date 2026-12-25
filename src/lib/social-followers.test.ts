import { describe, expect, it, vi } from "vitest";
import {
  DIRECT_REFRESH_MS,
  directFollowerCount,
  directNextCheckAt,
  freshnessLabel,
  newestCount,
  parseDirectState,
  readInstagramApiFollowers,
  readTikTokFollowers,
  runDirectSync,
  tiktokUsername,
  type DirectOutcome,
  type DirectSyncState,
  type DirectSyncStore,
} from "./social-followers";
import { createInstagramApiFetcher, createTikTokFetcher } from "./social-followers.server";

const T0 = Date.parse("2026-12-25T12:00:00.000Z");
const tiktokReply = (username: string, follower_count: unknown) => ({ data: { user: { open_id: "x", username, follower_count } }, error: { code: "ok", message: "" } });

function memoryStore(initial: DirectSyncState | null = null) {
  let state = initial;
  const writes: DirectSyncState[] = [];
  const store: DirectSyncStore = {
    read: async () => state,
    claim: async (previous, next) => {
      if ((previous?.last_attempt_at ?? null) !== (state?.last_attempt_at ?? null)) return false;
      state = next; writes.push(next); return true;
    },
    finish: async (next) => { state = next; writes.push(next); },
  };
  return { store, writes, get: () => state };
}
const fetcherOf = (...outcomes: DirectOutcome[]) => vi.fn(async () => outcomes.shift() ?? { ok: false as const, error: "unreachable" as const });

describe("TikTok follower reply", () => {
  it("accepts the GSM account with a whole nonnegative count", () => {
    expect(readTikTokFollowers(tiktokReply("gsm.drivingschool", 12345))).toEqual({ ok: true, count: 12345 });
    expect(readTikTokFollowers(tiktokReply("GSM.DrivingSchool", 0))).toEqual({ ok: true, count: 0 });
  });
  it("rejects another account, missing or unsafe numbers and provider errors", () => {
    expect(readTikTokFollowers(tiktokReply("someone.else", 999999))).toEqual({ ok: false, error: "wrong_account" });
    expect(readTikTokFollowers(tiktokReply("gsm.drivingschool", undefined))).toEqual({ ok: false, error: "no_count" });
    expect(readTikTokFollowers(tiktokReply("gsm.drivingschool", -1))).toEqual({ ok: false, error: "no_count" });
    expect(readTikTokFollowers(tiktokReply("gsm.drivingschool", "12345"))).toEqual({ ok: false, error: "no_count" });
    expect(readTikTokFollowers({ data: { user: { follower_count: 5 } } })).toEqual({ ok: false, error: "invalid_response" });
    expect(readTikTokFollowers({ data: {}, error: { code: "scope_not_authorized" } })).toEqual({ ok: false, error: "unauthorised" });
    expect(readTikTokFollowers("nope")).toEqual({ ok: false, error: "invalid_response" });
  });
});

describe("Instagram official API reply", () => {
  it("accepts only @gsm_driving_school_", () => {
    expect(readInstagramApiFollowers({ username: "gsm_driving_school_", followers_count: 7501 })).toEqual({ ok: true, count: 7501 });
    expect(readInstagramApiFollowers({ username: "other_school", followers_count: 7501 })).toEqual({ ok: false, error: "wrong_account" });
    expect(readInstagramApiFollowers({ username: "gsm_driving_school_" })).toEqual({ ok: false, error: "no_count" });
  });
});

describe("profile match", () => {
  it("reads only plain https TikTok profile links", () => {
    expect(tiktokUsername("https://www.tiktok.com/@gsm.drivingschool")).toBe("gsm.drivingschool");
    expect(tiktokUsername("https://www.tiktok.com/@gsm.drivingschool/video/1")).toBeNull();
    expect(tiktokUsername("http://www.tiktok.com/@gsm.drivingschool")).toBeNull();
    expect(tiktokUsername("https://evil.example/@gsm.drivingschool")).toBeNull();
  });
  it("shows no number when the stored or linked account differs", () => {
    const good: DirectSyncState = { username: "gsm.drivingschool", count: 10, synced_at: new Date(T0).toISOString(), last_attempt_at: new Date(T0).toISOString(), last_error: null, failures: 0 };
    expect(directFollowerCount(good, "gsm.drivingschool", "gsm.drivingschool")).toEqual({ count: 10, checkedAt: good.synced_at });
    expect(directFollowerCount(good, "gsm.drivingschool", "another")).toBeNull();
    expect(directFollowerCount({ ...good, username: "another" }, "gsm.drivingschool", "gsm.drivingschool")).toBeNull();
    expect(directFollowerCount(null, "gsm.drivingschool", "gsm.drivingschool")).toBeNull();
  });
});

describe("shared cached refresh", () => {
  it("stores the first count, reuses it for ten minutes, then follows increases and decreases", async () => {
    const { store, get } = memoryStore();
    const fetcher = fetcherOf({ ok: true, count: 1200 }, { ok: true, count: 1180 });
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0);
    expect(get()?.count).toBe(1200);
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0 + DIRECT_REFRESH_MS - 1);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0 + DIRECT_REFRESH_MS);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(get()?.count).toBe(1180);
  });
  it("keeps the last good count through errors and a mismatched account, backing off", async () => {
    const { store, get } = memoryStore();
    const fetcher = fetcherOf({ ok: true, count: 1200 }, { ok: false, error: "unreachable" }, { ok: false, error: "wrong_account" });
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0);
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0 + DIRECT_REFRESH_MS);
    expect(get()).toMatchObject({ count: 1200, failures: 1, last_error: "unreachable", synced_at: new Date(T0).toISOString() });
    await runDirectSync(store, fetcher, "gsm.drivingschool", T0 + 2 * DIRECT_REFRESH_MS);
    expect(get()).toMatchObject({ count: 1200, failures: 2, last_error: "wrong_account" });
    expect(directNextCheckAt(get()!)).toBe(T0 + 2 * DIRECT_REFRESH_MS + 2 * DIRECT_REFRESH_MS);
  });
  it("never produces a number when the first check fails", async () => {
    const { store, get } = memoryStore();
    await runDirectSync(store, fetcherOf({ ok: false, error: "wrong_account" }), "gsm.drivingschool", T0);
    expect(directFollowerCount(get(), "gsm.drivingschool", "gsm.drivingschool")).toBeNull();
  });
  it("makes one provider request when visits arrive together", async () => {
    const { store } = memoryStore();
    const fetcher = fetcherOf({ ok: true, count: 5 }, { ok: true, count: 6 });
    await Promise.all([runDirectSync(store, fetcher, "gsm.drivingschool", T0), runDirectSync(store, fetcher, "gsm.drivingschool", T0)]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("ignores malformed stored state", () => {
    expect(parseDirectState("x")).toBeNull();
    expect(parseDirectState({ count: -4, failures: "many", last_error: "boom" })).toMatchObject({ count: null, failures: 0, last_error: null });
  });
});

describe("official fetchers", () => {
  it("make no request without credentials", () => {
    expect(createTikTokFetcher({})).toBeNull();
    expect(createTikTokFetcher({ LOVABLE_API_KEY: "a" })).toBeNull();
    expect(createInstagramApiFetcher({})).toBeNull();
  });
  it("call only the fixed TikTok user info address, read-only, and hide provider failures", async () => {
    const ok = vi.fn(async () => new Response(JSON.stringify(tiktokReply("gsm.drivingschool", 4321)), { status: 200 }));
    const fetcher = createTikTokFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, ok as unknown as typeof fetch);
    expect(await fetcher?.()).toEqual({ ok: true, count: 4321 });
    const [url, init] = ok.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://connector-gateway.lovable.dev/tiktok/user/info/?fields=open_id,username,follower_count");
    expect(init.method).toBe("GET");
    expect(init.redirect).toBe("manual");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const denied = createTikTokFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, (async () => new Response("private provider detail", { status: 403 })) as unknown as typeof fetch);
    expect(await denied?.()).toEqual({ ok: false, error: "unauthorised" });
    expect(log).toHaveBeenCalledWith("TikTok follower check failed [403]");
    expect(log.mock.calls.flat().some((value) => String(value).includes("private provider detail"))).toBe(false);
    const down = createTikTokFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, (async () => { throw new Error("offline"); }) as unknown as typeof fetch);
    expect(await down?.()).toEqual({ ok: false, error: "unreachable" });
    log.mockRestore();
  });
  it("reads the Instagram professional account with a server-only token", async () => {
    const ok = vi.fn(async () => new Response(JSON.stringify({ username: "gsm_driving_school_", followers_count: 7600 }), { status: 200 }));
    const fetcher = createInstagramApiFetcher({ INSTAGRAM_ACCESS_TOKEN: "t" }, ok as unknown as typeof fetch);
    expect(await fetcher?.()).toEqual({ ok: true, count: 7600 });
    expect((ok.mock.calls[0] as unknown as [string])[0]).toBe("https://graph.instagram.com/me?fields=username,followers_count");
  });
});

describe("display", () => {
  it("prefers the most recently confirmed Instagram number", () => {
    const older = { count: 7400, checkedAt: "2026-12-24T12:00:00.000Z" };
    const newer = { count: 7390, checkedAt: "2026-12-25T11:55:00.000Z" };
    expect(newestCount(older, newer)).toEqual(newer);
    expect(newestCount(null, older)).toEqual(older);
    expect(newestCount(null, null)).toBeNull();
  });
  it("states when the number was checked without calling it live", () => {
    expect(freshnessLabel(new Date(T0 - 30_000).toISOString(), T0)).toBe("checked just now");
    expect(freshnessLabel(new Date(T0 - 7 * 60_000).toISOString(), T0)).toBe("checked 7 min ago");
    expect(freshnessLabel(new Date(T0 - 5 * 3_600_000).toISOString(), T0)).toBe("checked 5 h ago");
    expect(freshnessLabel("2026-12-20T10:00:00.000Z", T0)).toBe("checked 20 Dec");
    expect(freshnessLabel("not a date", T0)).toBe("");
  });
});
