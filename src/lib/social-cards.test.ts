import { describe, expect, it } from "vitest";
import { countUpStart, countUpValue, INSTAGRAM_LIKES_UNAVAILABLE, INSTAGRAM_REELS_INTERACTIONS, followersStat, totalFollowers, periodLabel, profileViewsStat, readProfileViews } from "./social-cards";

const NOW = Date.parse("2026-12-26T12:00:00Z");

describe("social card followers", () => {
  it("keeps the 13.6K TikTok snapshot dated 25 Dec 2026 until a verified count exists", () => {
    expect(followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked: null, now: NOW })).toMatchObject({ value: "13.6K", note: "As of 25 Dec 2026", source: "snapshot" });
  });
  it("prefers a verified TikTok count, including a lower one", () => {
    const stat = followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked: { count: 13533, checkedAt: "2026-12-26T11:55:00Z" }, now: NOW });
    expect(stat).toMatchObject({ value: "13,533", note: "checked 5 min ago", source: "checked" });
  });
  it("shows Instagram as 10.1K, owner-provided screenshot 26 Dec 2026, when nothing verified exists", () => {
    const stat = followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, now: NOW });
    expect(stat).toMatchObject({ value: "10.1K", note: "Owner-provided screenshot · 26 Dec 2026", count: 10100, approximate: true, source: "owner-reported" });
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, manual: 0, now: NOW })?.value).toBe("10.1K");
  });
  it("uses a newer dated manual snapshot, then a fresher verified sync", () => {
    const manualAt = "2026-12-26T23:00:00Z";
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, manual: 10200, manualAt, now: NOW })).toMatchObject({ value: "10,200", source: "manual", approximate: true });
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: { count: 10198, checkedAt: "2026-12-26T23:01:00Z" }, manual: 10200, manualAt, now: NOW })).toMatchObject({ value: "10,198", source: "checked" });
  });
  it("does not let an old sync or undated saved value override the newer owner screenshot", () => {
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: { count: 7498, checkedAt: "2026-12-26T09:00:00Z" }, manual: 7512, now: NOW })).toMatchObject({ value: "10.1K", source: "owner-reported" });
  });
  it("shows no figure for any other account", () => {
    expect(followersStat("instagram", { siteHandle: "someone_else", checked: { count: 9, checkedAt: "2026-12-26T09:00:00Z" }, now: NOW })).toBeNull();
    expect(followersStat("tiktok", { siteHandle: null, checked: null, now: NOW })).toBeNull();
  });
});

describe("social card profile views", () => {
  const saved = { tiktok_profile_views: 4210, tiktok_profile_views_from: "2026-12-01", tiktok_profile_views_to: "2026-12-25" };
  it("is hidden when the owner has entered nothing, never shown as zero", () => {
    expect(profileViewsStat("tiktok", { siteHandle: "gsm.drivingschool", saved: {}, today: "2026-12-26" })).toBeNull();
    expect(profileViewsStat("instagram", { siteHandle: "gsm_driving_school_", saved, today: "2026-12-26" })).toBeNull();
    expect(profileViewsStat("tiktok", { siteHandle: "gsm.drivingschool", saved: { ...saved, tiktok_profile_views: 0 }, today: "2026-12-26" })).toBeNull();
  });
  it("shows an entered snapshot with its exact period and source", () => {
    expect(profileViewsStat("tiktok", { siteHandle: "gsm.drivingschool", saved, today: "2026-12-26" })).toEqual({
      key: "profile-views", label: "Profile views", value: "4,210", note: "1–25 Dec 2026 · TikTok Analytics", source: "owner-entered",
    });
  });
  it("rejects a missing date, a reversed period, a future period and the wrong account", () => {
    expect(readProfileViews("tiktok", { tiktok_profile_views: 5 }, "2026-12-26").problem).toMatch(/start and an end date/);
    expect(readProfileViews("tiktok", { ...saved, tiktok_profile_views_from: "2026-12-26" }, "2026-12-26").problem).toMatch(/after its end/);
    expect(readProfileViews("tiktok", { ...saved, tiktok_profile_views_to: "2027-01-05" }, "2026-12-26").problem).toMatch(/future/);
    expect(readProfileViews("tiktok", { ...saved, tiktok_profile_views: 12.5 }, "2026-12-26").problem).toMatch(/whole number/);
    expect(profileViewsStat("tiktok", { siteHandle: "other", saved, today: "2026-12-26" })).toBeNull();
  });
  it("writes reporting periods plainly", () => {
    expect(periodLabel("2026-11-28", "2026-12-25")).toBe("28 Nov – 25 Dec 2026");
    expect(periodLabel("2025-12-20", "2026-01-18")).toBe("20 Dec 2025 – 18 Jan 2026");
    expect(periodLabel("2026-12-25", "2026-12-25")).toBe("25 Dec 2026");
  });
});

describe("Instagram likes", () => {
  it("says Not available instead of inventing a likes total", () => {
    expect(INSTAGRAM_LIKES_UNAVAILABLE).toMatchObject({ key: "likes", label: "Likes", value: "Not available", source: "unavailable" });
    expect(INSTAGRAM_LIKES_UNAVAILABLE.value).not.toMatch(/\d/);
  });
});

describe("Total followers", () => {
  const ig = (checked: { count: number; checkedAt: string } | null) => followersStat("instagram", { siteHandle: "gsm_driving_school_", checked, now: NOW });
  const tt = (checked: { count: number; checkedAt: string } | null) => followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked, now: NOW });
  const at = "2026-12-26T23:01:00Z";
  it("adds the 10.1K owner estimate to the verified TikTok count and marks the sum approximate", () => {
    expect(totalFollowers(ig(null), tt({ count: 13742, checkedAt: at }))).toEqual({ total: 23842, approximate: true, instagram: 10100, tiktok: 13742 });
  });
  it("is exact only when both counts are verified, and follows decreases", () => {
    expect(totalFollowers(ig({ count: 10112, checkedAt: at }), tt({ count: 13700, checkedAt: at }))).toEqual({ total: 23812, approximate: false, instagram: 10112, tiktok: 13700 });
  });
  it("falls back to the dated snapshots, still approximate", () => {
    expect(totalFollowers(ig(null), tt(null))).toMatchObject({ total: 23700, approximate: true });
  });
  it("shows no total when either account has no figure", () => {
    expect(totalFollowers(null, tt(null))).toBeNull();
    expect(totalFollowers(ig(null), null)).toBeNull();
  });
});

describe("Instagram screenshot interaction metric", () => {
  it("shows the All-filter screenshot as 30K Reels interactions, not likes or subscribers", () => {
    expect(INSTAGRAM_REELS_INTERACTIONS).toEqual({ key: "reels-interactions", label: "Reels interactions", value: "30K", note: "Owner-provided screenshot · 26 Dec 2026", source: "owner-reported" });
  });
  it("recomputes the combined total when a newer manual Instagram snapshot changes", () => {
    const instagram = followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, manual: 10200, manualAt: "2026-12-26T23:30:00Z", now: NOW });
    const tiktok = followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked: { count: 13750, checkedAt: "2026-12-26T23:41:50Z" }, now: NOW });
    expect(totalFollowers(instagram, tiktok)).toEqual({ total: 23950, approximate: true, instagram: 10200, tiktok: 13750 });
  });
});

describe("Total followers count-up", () => {
  const total = 23850;
  it("starts at 1,000, only ever rises and stops exactly on the real total", () => {
    expect(countUpValue(0, total)).toBe(1000);
    expect(countUpStart(total)).toBe(1000);
    let previous = 0;
    for (let i = 0; i <= 200; i++) {
      const value = countUpValue(i / 200, total);
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeLessThanOrEqual(total);
      previous = value;
    }
    expect(countUpValue(1, total)).toBe(total);
    expect(countUpValue(7, total)).toBe(total);
  });
  it("passes 5,000, 10,000, 15,000 and 20,000 on the way, and nothing above the total", () => {
    const values = Array.from({ length: 201 }, (_, i) => countUpValue(i / 200, total));
    for (const step of [5000, 10000, 15000, 20000]) {
      expect(values.some((value) => value < step)).toBe(true);
      expect(values.some((value) => value >= step)).toBe(true);
    }
    expect(Math.max(...values)).toBe(total);
  });
  it("starts from zero for a small total", () => {
    expect(countUpValue(0, 800)).toBe(0);
    expect(countUpValue(1, 800)).toBe(800);
  });
});
