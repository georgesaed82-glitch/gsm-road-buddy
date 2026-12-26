import { describe, expect, it, vi } from "vitest";
import { GSM_VIDEOS, HIDDEN_GSM_VIDEO_IDS } from "./gsm-videos";
import { createTikTokVideoFetcher } from "./social-followers.server";
import {
  TIKTOK_SNAPSHOT, TIKTOK_SUBSCRIBE_URL, asOfLabel, parseTikTokVideoState, publicTikTokVideoStats, rankByViews,
  readTikTokAccount, readTikTokVideoViews, runTikTokVideoSync, tiktokStats,
  type TikTokVideoSyncState, type TikTokVideoSyncStore,
} from "./tiktok-stats";

const now = Date.parse("2026-12-26T10:00:00Z");
const SHOWN_ID = GSM_VIDEOS[0]!.id;
const HIDDEN_ID = HIDDEN_GSM_VIDEO_IDS[0]!;
const account = (username: string, likes?: number) => ({ data: { user: { open_id: "x", username, ...(likes === undefined ? {} : { likes_count: likes }) } }, error: { code: "ok" } });

function memoryStore(initial: TikTokVideoSyncState | null = null) {
  let state = initial;
  const store: TikTokVideoSyncStore = {
    async read() { return state; },
    async claim(previous, next) { if (previous?.last_attempt_at !== state?.last_attempt_at && (previous || state)) return false; state = next; return true; },
    async finish(next) { state = next; },
  };
  return { store, get: () => state };
}

describe("TikTok stats row", () => {
  const base = { siteHandle: "gsm.drivingschool", followers: null, likes: null, now };

  it("shows only followers and likes, dated 25 Dec 2026, when nothing has been confirmed from the account", () => {
    const stats = tiktokStats(base);
    expect(stats.map((s) => [s.label, s.value, s.note])).toEqual([
      ["Followers", "13.6K", "As of 25 Dec 2026"],
      ["Likes", "63.5K", "As of 25 Dec 2026"],
    ]);
  });

  it("prefers numbers confirmed from the verified account, including lower ones", () => {
    const stats = tiktokStats({ ...base, followers: { count: 13412, checkedAt: "2026-12-26T09:55:00Z" }, likes: { count: 64120, checkedAt: "2026-12-26T09:55:00Z" } });
    expect(stats[0]).toMatchObject({ value: "13,412", note: "checked 5 min ago", source: "checked" });
    expect(stats[1]).toMatchObject({ value: "64,120", source: "checked" });
    expect(stats).toHaveLength(2);
  });

  it("shows no figures for any other handle", () => {
    expect(tiktokStats({ ...base, siteHandle: "someone.else" })).toEqual([]);
    expect(tiktokStats({ ...base, siteHandle: null })).toEqual([]);
  });

  it("never carries a paid-subscriber figure, even when old saved settings are passed in", () => {
    const withOld = { ...base, tiktok_paid_subscribers: 5, tiktok_paid_subscribers_date: "2027-01-10", social: { tiktok_paid_subscribers: 5 } };
    const stats = tiktokStats(withOld);
    expect(stats.map((s) => s.key)).toEqual(["followers", "likes"]);
    expect(JSON.stringify(stats)).not.toMatch(/paid|subscriber/i);
    expect(JSON.stringify(TIKTOK_SNAPSHOT)).not.toMatch(/paid|subscriber/i);
    expect(asOfLabel("2027-01-10")).toBe("As of 10 Jan 2027");
  });

  it("keeps the owner's exact subscription link", () => {
    expect(TIKTOK_SUBSCRIBE_URL).toBe("https://vm.tiktok.com/ZN9me6qKUdmYa-GBLdn/");
  });
});

describe("official TikTok post views", () => {
  const ids = [SHOWN_ID, GSM_VIDEOS[1]!.id];

  it("reads the account only for @gsm.drivingschool", () => {
    expect(readTikTokAccount(account("gsm.drivingschool", 64120))).toEqual({ ok: true, likes: 64120 });
    expect(readTikTokAccount(account("gsm.drivingschool"))).toEqual({ ok: true, likes: null });
    expect(readTikTokAccount(account("other.school", 9))).toEqual({ ok: false, error: "wrong_account" });
    expect(readTikTokAccount({ error: { code: "scope_not_authorized" } })).toEqual({ ok: false, error: "unauthorised" });
  });

  it("keeps view counts only for GSM's listed posts and valid numbers", () => {
    const payload = { data: { videos: [{ id: ids[0], view_count: 375812 }, { id: "9999999999999999999", view_count: 5 }, { id: ids[1], view_count: -2 }, { id: 7, view_count: 1 }] }, error: { code: "ok" } };
    expect(readTikTokVideoViews(payload, ids)).toEqual({ [SHOWN_ID]: 375812 });
    expect(readTikTokVideoViews({ error: { code: "scope_not_authorized" } }, ids)).toBeNull();
  });

  it("ranks the most viewed first and leaves posts without a figure in curated order", () => {
    const all = GSM_VIDEOS;
    expect(rankByViews(all, null)).toBe(all);
    expect(rankByViews(all, null)[0]?.title).toBe("Police approaching: hold your lane?");
    const ranked = rankByViews(all, { [all[3]!.id]: 900, [all[0]!.id]: 500, [all[5]!.id]: 900, [HIDDEN_ID]: 999999 });
    expect(ranked.slice(0, 4).map((v) => v.id)).toEqual([all[3]!.id, all[5]!.id, all[0]!.id, all[1]!.id]);
    expect(ranked).toHaveLength(6);
    expect(ranked.some((v) => v.id === HIDDEN_ID)).toBe(false);
  });

  it("checks at most every ten minutes and keeps the last good figures through a failure", async () => {
    const { store, get } = memoryStore();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, likes: 64120, views: { [SHOWN_ID]: 375812 } });
    await runTikTokVideoSync(store, fetcher, now);
    await runTikTokVideoSync(store, fetcher, now + 9 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
    fetcher.mockResolvedValue({ ok: false, error: "unreachable" });
    const after = await runTikTokVideoSync(store, fetcher, now + 11 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(after?.views).toEqual({ [SHOWN_ID]: 375812 });
    expect(publicTikTokVideoStats(get(), "gsm.drivingschool")).toEqual({
      likes: { count: 64120, checkedAt: new Date(now).toISOString() },
      views: { [SHOWN_ID]: 375812 },
      checkedAt: new Date(now).toISOString(),
    });
  });

  it("publishes nothing for another account, another site profile or before a first success", () => {
    const good = parseTikTokVideoState({ username: "gsm.drivingschool", likes: 1, views: { [SHOWN_ID]: 2 }, synced_at: "2026-12-26T10:00:00Z", last_attempt_at: "2026-12-26T10:00:00Z" });
    expect(publicTikTokVideoStats(good, "someone.else")).toBeNull();
    expect(publicTikTokVideoStats(good ? { ...good, username: "other" } : null, "gsm.drivingschool")).toBeNull();
    expect(publicTikTokVideoStats(good ? { ...good, synced_at: null } : null, "gsm.drivingschool")).toBeNull();
    expect(publicTikTokVideoStats(null, "gsm.drivingschool")).toBeNull();
  });

  it("never publishes or asks for figures for a post hidden from the website, even from older saved results", () => {
    const stale = parseTikTokVideoState({ username: "gsm.drivingschool", likes: 1, views: { [HIDDEN_ID]: 375812, [SHOWN_ID]: 40 }, synced_at: "2026-12-26T10:00:00Z", last_attempt_at: "2026-12-26T10:00:00Z" });
    expect(publicTikTokVideoStats(stale, "gsm.drivingschool")?.views).toEqual({ [SHOWN_ID]: 40 });
    const reply = { data: { videos: [{ id: HIDDEN_ID, view_count: 375812 }, { id: SHOWN_ID, view_count: 40 }] }, error: { code: "ok" } };
    expect(readTikTokVideoViews(reply, GSM_VIDEOS.map((v) => v.id))).toEqual({ [SHOWN_ID]: 40 });
  });

  it("makes no request without the TikTok connection and only fixed read requests with it", async () => {
    expect(createTikTokVideoFetcher({})).toBeNull();
    expect(createTikTokVideoFetcher({ LOVABLE_API_KEY: "a" })).toBeNull();
    const calls: { url: string; method: string | undefined; body: unknown }[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, method: init.method, body: init.body });
      return url.includes("/user/info/")
        ? new Response(JSON.stringify(account("gsm.drivingschool", 64120)))
        : new Response(JSON.stringify({ data: { videos: [{ id: SHOWN_ID, view_count: 375812 }] }, error: { code: "ok" } }));
    }) as unknown as typeof fetch;
    const fetcher = createTikTokVideoFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, fetchImpl);
    expect(await fetcher?.()).toEqual({ ok: true, likes: 64120, views: { [SHOWN_ID]: 375812 } });
    expect(calls.map((c) => [c.method, c.url])).toEqual([
      ["GET", "https://connector-gateway.lovable.dev/tiktok/user/info/?fields=open_id,username,likes_count"],
      ["POST", "https://connector-gateway.lovable.dev/tiktok/video/query/?fields=id,view_count"],
    ]);
    const sent = JSON.parse(String(calls[1]?.body)) as { filters: { video_ids: string[] } };
    expect(sent.filters.video_ids).toEqual(GSM_VIDEOS.map((v) => v.id));
    for (const id of HIDDEN_GSM_VIDEO_IDS) expect(sent.filters.video_ids).not.toContain(id);
  });

  it("asks for no post figures from the wrong account, and gives none when the video permission is missing", async () => {
    const wrong = vi.fn(async () => new Response(JSON.stringify(account("other.school", 5)))) as unknown as typeof fetch;
    expect(await createTikTokVideoFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, wrong)?.()).toEqual({ ok: false, error: "wrong_account" });
    expect(wrong).toHaveBeenCalledTimes(1);
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const noScope = (async (url: string) => (url.includes("/user/info/") ? new Response(JSON.stringify(account("gsm.drivingschool", 5))) : new Response("secret provider detail", { status: 403 }))) as unknown as typeof fetch;
    expect(await createTikTokVideoFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, noScope)?.()).toEqual({ ok: true, likes: 5, views: {} });
    expect(errors.mock.calls.flat().join(" ")).not.toContain("secret provider detail");
    errors.mockRestore();
  });
});
