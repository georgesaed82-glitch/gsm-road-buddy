import { describe, expect, it } from "vitest";
import { INSTAGRAM_LIKES_UNAVAILABLE, followersStat, totalFollowers, periodLabel, profileViewsStat, readProfileViews } from "./social-cards";

const NOW = Date.parse("2026-12-26T12:00:00Z");

describe("social card followers", () => {
  it("keeps the 13.6K TikTok snapshot dated 25 Dec 2026 until a verified count exists", () => {
    expect(followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked: null, now: NOW })).toMatchObject({ value: "13.6K", note: "As of 25 Dec 2026", source: "snapshot" });
  });
  it("prefers a verified TikTok count, including a lower one", () => {
    const stat = followersStat("tiktok", { siteHandle: "gsm.drivingschool", checked: { count: 13533, checkedAt: "2026-12-26T11:55:00Z" }, now: NOW });
    expect(stat).toMatchObject({ value: "13,533", note: "checked 5 min ago", source: "checked" });
  });
  it("shows Instagram as 10K, owner-reported 26 Dec 2026, when nothing verified exists", () => {
    const stat = followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, now: NOW });
    expect(stat).toMatchObject({ value: "10K", note: "Owner-reported 26 Dec 2026", count: 10000, approximate: true, source: "owner-reported" });
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, manual: 0, now: NOW })?.value).toBe("10K");
  });
  it("uses a saved manual Instagram number, then a verified sync over it", () => {
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: null, manual: 7512, now: NOW })).toMatchObject({ value: "7,512", note: "Manual update", source: "manual" });
    expect(followersStat("instagram", { siteHandle: "gsm_driving_school_", checked: { count: 7498, checkedAt: "2026-12-26T09:00:00Z" }, manual: 7512, now: NOW })).toMatchObject({ value: "7,498", source: "checked" });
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
  const at = "2026-12-26T11:55:00Z";
  it("adds the 10K owner estimate to the verified TikTok count and marks the sum approximate", () => {
    expect(totalFollowers(ig(null), tt({ count: 13742, checkedAt: at }))).toEqual({ total: 23742, approximate: true, instagram: 10000, tiktok: 13742 });
  });
  it("is exact only when both counts are verified, and follows decreases", () => {
    expect(totalFollowers(ig({ count: 10112, checkedAt: at }), tt({ count: 13700, checkedAt: at }))).toEqual({ total: 23812, approximate: false, instagram: 10112, tiktok: 13700 });
  });
  it("falls back to the dated snapshots, still approximate", () => {
    expect(totalFollowers(ig(null), tt(null))).toMatchObject({ total: 23600, approximate: true });
  });
  it("shows no total when either account has no figure", () => {
    expect(totalFollowers(null, tt(null))).toBeNull();
    expect(totalFollowers(ig(null), null)).toBeNull();
  });
});
