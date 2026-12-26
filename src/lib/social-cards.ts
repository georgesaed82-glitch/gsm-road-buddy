/**
 * Figures for the two social cards on Home. Pure rules only.
 * Each card shows two cells. TikTok: Followers and Likes. Instagram: Followers and, because Instagram publishes
 * no account-wide likes total, either a verified owner-entered Profile views snapshot or Likes "Not available".
 * Reach, video views, likes, website traffic and clicks are never shown as profile views,
 * and a missing figure is hidden rather than shown as zero.
 */
import { isValidInstagramFollowers } from "./instagram";
import { INSTAGRAM_SYNC_USERNAME } from "./instagram-followers";
import { freshnessLabel, type PublicFollowerCount } from "./social-followers";
import { TIKTOK_HANDLE } from "./tiktok";
import { TIKTOK_SNAPSHOT, asOfLabel, isDateOnly } from "./tiktok-stats";

export type SocialPlatform = "instagram" | "tiktok";
export type SocialCardStat = {
  key: "followers" | "likes" | "profile-views";
  label: string;
  value: string;
  note: string;
  /** Followers only: the number behind the value, and whether it is a rounded or owner-reported estimate. */
  count?: number;
  approximate?: boolean;
  source: "checked" | "manual" | "snapshot" | "owner-reported" | "owner-entered" | "unavailable";
};

/** The only accounts a figure may describe. */
export const SOCIAL_CARD_HANDLES: Record<SocialPlatform, string> = { instagram: INSTAGRAM_SYNC_USERNAME, tiktok: TIKTOK_HANDLE };

/** The owner reported 10,000 Instagram followers on 26 Dec 2026: a rounded owner figure, not an exact or live count. */
export const INSTAGRAM_OWNER_REPORTED = { value: "10K", count: 10_000, note: "Owner-reported 26 Dec 2026" } as const;
/** The rounded TikTok snapshot (13.6K) as a number, used only until a verified count exists. */
const TIKTOK_SNAPSHOT_FOLLOWERS = 13_600;

/** Where the owner reads the profile-views figure they enter in Admin → Site settings → Social links. */
export const PROFILE_VIEWS_SOURCE: Record<SocialPlatform, string> = { instagram: "Instagram Insights", tiktok: "TikTok Analytics" };

const exact = new Intl.NumberFormat("en-GB");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function followersStat(platform: SocialPlatform, input: {
  siteHandle: string | null;
  checked: PublicFollowerCount | null | undefined;
  /** Instagram only: the number the owner saved by hand. */
  manual?: unknown;
  now: number;
}): SocialCardStat | null {
  if (input.siteHandle !== SOCIAL_CARD_HANDLES[platform]) return null;
  const base = { key: "followers" as const, label: "Followers" };
  if (input.checked) return { ...base, value: exact.format(input.checked.count), note: freshnessLabel(input.checked.checkedAt, input.now), count: input.checked.count, approximate: false, source: "checked" };
  if (platform === "tiktok") return { ...base, value: TIKTOK_SNAPSHOT.followers, note: asOfLabel(TIKTOK_SNAPSHOT.asOf), count: TIKTOK_SNAPSHOT_FOLLOWERS, approximate: true, source: "snapshot" };
  if (isValidInstagramFollowers(input.manual) && input.manual > 0) return { ...base, value: exact.format(input.manual), note: "Manual update", count: input.manual, approximate: false, source: "manual" };
  return { ...base, value: INSTAGRAM_OWNER_REPORTED.value, note: INSTAGRAM_OWNER_REPORTED.note, count: INSTAGRAM_OWNER_REPORTED.count, approximate: true, source: "owner-reported" };
}

export type TotalFollowers = { total: number; approximate: boolean; instagram: number; tiktok: number };
/**
 * Instagram followers plus TikTok followers: a combined count across the two accounts, not unique people.
 * Null unless both accounts have a figure; approximate while either figure is a rounded or owner-reported one.
 */
export function totalFollowers(instagram: SocialCardStat | null, tiktok: SocialCardStat | null): TotalFollowers | null {
  if (instagram?.count === undefined || tiktok?.count === undefined) return null;
  return { total: instagram.count + tiktok.count, approximate: instagram.approximate === true || tiktok.approximate === true, instagram: instagram.count, tiktok: tiktok.count };
}

export type ProfileViewsSnapshot = { count: number; from: string; to: string };
export const profileViewsKeys = (platform: SocialPlatform) => ({
  count: `${platform}_profile_views`,
  from: `${platform}_profile_views_from`,
  to: `${platform}_profile_views_to`,
} as const);

const blank = (v: unknown) => v === undefined || v === null || v === "";

/** Null when nothing is entered; otherwise the problem, in the owner's words, or the valid snapshot. */
export function readProfileViews(platform: SocialPlatform, saved: Record<string, unknown>, today: string | null): { snapshot: ProfileViewsSnapshot | null; problem: string | null } {
  const keys = profileViewsKeys(platform);
  const count = saved[keys.count];
  const from = saved[keys.from];
  const to = saved[keys.to];
  if (blank(count) && blank(from) && blank(to)) return { snapshot: null, problem: null };
  const name = PROFILE_VIEWS_SOURCE[platform];
  const fail = (problem: string) => ({ snapshot: null, problem });
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 1) return fail(`${name} profile views must be a whole number of 1 or more, or left blank with both dates.`);
  if (!isDateOnly(from) || !isDateOnly(to)) return fail(`${name} profile views need both a start and an end date for the reporting period.`);
  if (from > to) return fail(`${name} profile views: the period's start date is after its end date.`);
  if (today && to > today) return fail(`${name} profile views: the period cannot end in the future.`);
  return { snapshot: { count, from, to }, problem: null };
}

/** "1–25 Dec 2026", "28 Nov – 25 Dec 2026" or "20 Dec 2025 – 18 Jan 2026". */
export function periodLabel(from: string, to: string): string {
  const [fy, fm, fd] = from.split("-").map(Number) as [number, number, number];
  const [ty, tm, td] = to.split("-").map(Number) as [number, number, number];
  const end = `${td} ${MONTHS[tm - 1]} ${ty}`;
  if (from === to) return end;
  if (fy === ty && fm === tm) return `${fd}–${end}`;
  if (fy === ty) return `${fd} ${MONTHS[fm - 1]} – ${end}`;
  return `${fd} ${MONTHS[fm - 1]} ${fy} – ${end}`;
}

/** Shown only for the confirmed account and only from a complete, valid owner-entered snapshot. */
export function profileViewsStat(platform: SocialPlatform, input: { siteHandle: string | null; saved: Record<string, unknown>; today: string | null }): SocialCardStat | null {
  if (input.siteHandle !== SOCIAL_CARD_HANDLES[platform]) return null;
  const { snapshot } = readProfileViews(platform, input.saved, input.today);
  if (!snapshot) return null;
  return {
    key: "profile-views",
    label: "Profile views",
    value: exact.format(snapshot.count),
    note: `${periodLabel(snapshot.from, snapshot.to)} · ${PROFILE_VIEWS_SOURCE[platform]}`,
    source: "owner-entered",
  };
}

/** Instagram gives no account-wide likes total, so the cell says so rather than showing a made-up number. */
export const INSTAGRAM_LIKES_UNAVAILABLE: SocialCardStat = { key: "likes", label: "Likes", value: "Not available", note: "Instagram shows no total", source: "unavailable" };
