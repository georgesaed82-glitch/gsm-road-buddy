import normalOrEmergency from "@/assets/reels/normal-or-emergency.mp4.asset.json";
import normalOrEmergencyPoster from "@/assets/reels/normal-or-emergency-poster.jpg.asset.json";

/**
 * Owner-approved free GSM previews that play on this site without a TikTok login.
 * They are site-hosted clips, not TikTok posts: they never carry TikTok view figures.
 * These ids are also the only ids the website-play counter reads or accepts.
 *
 * Hidden from the website by the owner (26 Dec 2026), files kept in src/assets/reels:
 * "Would you stop or go?", "Three exits", "Second signal" and "Would you pass?".
 * Do not list them again without the owner asking.
 */
export const GSM_PREVIEW_IDS = ["normal-or-emergency"] as const;
export type GsmPreviewId = (typeof GSM_PREVIEW_IDS)[number];

export type GsmPreview = {
  id: GsmPreviewId;
  title: string;
  videoUrl: string;
  posterUrl: string;
  /** False for clips whose file has no audio track. */
  hasSound: boolean;
};

export const GSM_PREVIEWS: GsmPreview[] = [
  { id: "normal-or-emergency", title: "Normal stop or emergency?", videoUrl: normalOrEmergency.url, posterUrl: normalOrEmergencyPoster.url, hasSound: true },
];

export function isGsmPreviewId(value: unknown): value is GsmPreviewId {
  return typeof value === "string" && (GSM_PREVIEW_IDS as readonly string[]).includes(value);
}
