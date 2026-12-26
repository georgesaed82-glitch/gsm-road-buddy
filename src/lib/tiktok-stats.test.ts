import { describe, expect, it, vi } from "vitest";
import { FEATURED_GSM_VIDEO, GALLERY_GSM_VIDEOS, FEATURED_GSM_VIDEO_ID } from "./gsm-videos";
import { createTikTokVideoFetcher } from "./social-followers.server";
import {
  PINNED_ROUNDABOUTS_STAT, TIKTOK_SUBSCRIBE_URL, asOfLabel, parseTikTokVideoState, publicTikTokVideoStats, rankByViews,
  readTikTokAccount, readTikTokVideoViews, resolvePaidSubscribers, runTikTokVideoSync, tiktokStats,
  type TikTokVideoSyncState, type TikTokVideoSyncStore,
} from "./tiktok-stats";

const now = Date.parse("2026-12-26T10:00:00Z");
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
  const base = { siteHandle: "gsm.drivingschool", followers: null, likes: null, social: {}, now };

  it("shows the dated 25 Dec 2026 figures when nothing has been confirmed from the account", () => {
    const stats = tiktokStats(base);
    expect(stats.map((s) => [s.label, s.value, s.note])).toEqual([
      ["Followers", "13.6K", "As of 25 Dec 2026"],
      ["Likes", "63.5K", "As of 25 Dec 2026"],
      ["Paid subscribers", "3", "As of 25 Dec 2026"],
    ]);
  });

  it("prefers numbers confirmed from the verified account, including lower ones", () => {
    const stats = tiktokStats({ ...base, followers: { count: 13412, checkedAt: "2026-12-26T09:55:00Z" }, likes: { count: 64120, checkedAt: "2026-12-26T09:55:00Z" } });
    expect(stats[0]).toMatchObject({ value: "13,412", note: "checked 5 min ago", source: "checked" });
    expect(stats[1]).toMatchObject({ value: "64,120", source: "checked" });
    expect(stats[2]).toMatchObject({ label: "Paid subscribers", value: "3", source: "owner" });
  });

  it("shows no figures for any other handle", () => {
    expect(tiktokStats({ ...base, siteHandle: "someone.else" })).toEqual([]);
    expect(tiktokStats({ ...base, siteHandle: null })).toEqual([]);
  });

  it("uses the owner's saved paid-subscriber number only with a valid date", () => {
    expect(resolvePaidSubscribers({ tiktok_paid_subscribers: 5, tiktok_paid_subscribers_date: "2027-01-10" })).toEqual({ count: 5, asOf: "2027-01-10" });
    expect(resolvePaidSubscribers({ tiktok_paid_subscribers: 0, tiktok_paid_subscribers_date: "2027-01-10" }).count).toBe(0);
    for (const bad of [{ tiktok_paid_subscribers: 5 }, { tiktok_paid_subscribers: 5, tiktok_paid_subscribers_date: "2027-02-31" }, { tiktok_paid_subscribers: -1, tiktok_paid_subscribers_date: "2027-01-10" }, { tiktok_paid_subscribers: "5", tiktok_paid_subscribers_date: "2027-01-10" }]) {
      expect(resolvePaidSubscribers(bad)).toEqual({ count: 3, asOf: "2026-12-25" });
    }
    expect(asOfLabel("2027-01-10")).toBe("As of 10 Jan 2027");
  });

  it("keeps the owner's exact subscription link and the pinned figure dated and unattached to a post", () => {
    expect(TIKTOK_SUBSCRIBE_URL).toBe("https://vm.tiktok.com/ZN9me6qKUdmYa-GBLdn/");
    expect(PINNED_ROUNDABOUTS_STAT).toEqual({ label: "Pinned roundabouts video", views: "375.8K", asOf: "2026-12-25" });
    expect(Object.keys(PINNED_ROUNDABOUTS_STAT)).not.toContain("id");
  });
});

describe("official TikTok post views", () => {
  const ids = [FEATURED_GSM_VIDEO_ID, "7703298255622442263"];

  it("reads the account only for @gsm.drivingschool", () => {
    expect(readTikTokAccount(account("gsm.drivingschool", 64120))).toEqual({ ok: true, likes: 64120 });
    expect(readTikTokAccount(account("gsm.drivingschool"))).toEqual({ ok: true, likes: null });
    expect(readTikTokAccount(account("other.school", 9))).toEqual({ ok: false, error: "wrong_account" });
    expect(readTikTokAccount({ error: { code: "scope_not_authorized" } })).toEqual({ ok: false, error: "unauthorised" });
  });

  it("keeps view counts only for GSM's listed posts and valid numbers", () => {
    const payload = { data: { videos: [{ id: ids[0], view_count: 375812 }, { id: "9999999999999999999", view_count: 5 }, { id: ids[1], view_count: -2 }, { id: 7, view_count: 1 }] }, error: { code: "ok" } };
    expect(readTikTokVideoViews(payload, ids)).toEqual({ [FEATURED_GSM_VIDEO_ID]: 375812 });
    expect(readTikTokVideoViews({ error: { code: "scope_not_authorized" } }, ids)).toBeNull();
  });

  it("ranks the most viewed first and leaves posts without a figure in curated order", () => {
    const all = [FEATURED_GSM_VIDEO, ...GALLERY_GSM_VIDEOS];
    expect(rankByViews(all, null)).toBe(all);
    const ranked = rankByViews(all, { [all[3]!.id]: 900, [all[0]!.id]: 500, [all[5]!.id]: 900 });
    expect(ranked.slice(0, 4).map((v) => v.id)).toEqual([all[3]!.id, all[5]!.id, all[0]!.id, all[1]!.id]);
    expect(ranked).toHaveLength(11);
  });

  it("checks at most every ten minutes and keeps the last good figures through a failure", async () => {
    const { store, get } = memoryStore();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, likes: 64120, views: { [FEATURED_GSM_VIDEO_ID]: 375812 } });
    await runTikTokVideoSync(store, fetcher, now);
    await runTikTokVideoSync(store, fetcher, now + 9 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
    fetcher.mockResolvedValue({ ok: false, error: "unreachable" });
    const after = await runTikTokVideoSync(store, fetcher, now + 11 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(after?.views).toEqual({ [FEATURED_GSM_VIDEO_ID]: 375812 });
    expect(publicTikTokVideoStats(get(), "gsm.drivingschool")).toEqual({
      likes: { count: 64120, checkedAt: new Date(now).toISOString() },
      views: { [FEATURED_GSM_VIDEO_ID]: 375812 },
      checkedAt: new Date(now).toISOString(),
    });
  });

  it("publishes nothing for another account, another site profile or before a first success", () => {
    const good = parseTikTokVideoState({ username: "gsm.drivingschool", likes: 1, views: { [FEATURED_GSM_VIDEO_ID]: 2 }, synced_at: "2026-12-26T10:00:00Z", last_attempt_at: "2026-12-26T10:00:00Z" });
    expect(publicTikTokVideoStats(good, "someone.else")).toBeNull();
    expect(publicTikTokVideoStats(good ? { ...good, username: "other" } : null, "gsm.drivingschool")).toBeNull();
    expect(publicTikTokVideoStats(good ? { ...good, synced_at: null } : null, "gsm.drivingschool")).toBeNull();
    expect(publicTikTokVideoStats(null, "gsm.drivingschool")).toBeNull();
  });

  it("makes no request without the TikTok connection and only fixed read requests with it", async () => {
    expect(createTikTokVideoFetcher({})).toBeNull();
    expect(createTikTokVideoFetcher({ LOVABLE_API_KEY: "a" })).toBeNull();
    const calls: { url: string; method: string | undefined; body: unknown }[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, method: init.method, body: init.body });
      return url.includes("/user/info/")
        ? new Response(JSON.stringify(account("gsm.drivingschool", 64120)))
        : new Response(JSON.stringify({ data: { videos: [{ id: FEATURED_GSM_VIDEO_ID, view_count: 375812 }] }, error: { code: "ok" } }));
    }) as unknown as typeof fetch;
    const fetcher = createTikTokVideoFetcher({ LOVABLE_API_KEY: "a", TIKTOK_API_KEY: "b" }, fetchImpl);
    expect(await fetcher?.()).toEqual({ ok: true, likes: 64120, views: { [FEATURED_GSM_VIDEO_ID]: 375812 } });
    expect(calls.map((c) => [c.method, c.url])).toEqual([
      ["GET", "https://connector-gateway.lovable.dev/tiktok/user/info/?fields=open_id,username,likes_count"],
      ["POST", "https://connector-gateway.lovable.dev/tiktok/video/query/?fields=id,view_count"],
    ]);
    const sent = JSON.parse(String(calls[1]?.body)) as { filters: { video_ids: string[] } };
    expect(sent.filters.video_ids).toHaveLength(11);
    expect(sent.filters.video_ids).toContain(FEATURED_GSM_VIDEO_ID);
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
