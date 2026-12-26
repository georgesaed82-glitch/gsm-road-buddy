import threeExits from "@/assets/reels/three-exits.mp4.asset.json";
import threeExitsPoster from "@/assets/reels/three-exits-poster.jpg.asset.json";
import normalOrEmergency from "@/assets/reels/normal-or-emergency.mp4.asset.json";
import normalOrEmergencyPoster from "@/assets/reels/normal-or-emergency-poster.jpg.asset.json";

/**
 * Owner-approved free GSM previews that play on this site without a TikTok login.
 * They are site-hosted clips, not TikTok posts: they never carry TikTok view figures.
 * These ids are also the only ids the website-play counter reads or accepts.
 *
 * Hidden from the website by the owner (26 Dec 2026), files kept in src/assets/reels:
 * "Would you stop or go?", "Second signal" and "Would you pass?".
 * Three exits was explicitly restored for the simplified selection on 26 Dec 2026.
 * Do not list them again without the owner asking.
 */
export const GSM_PREVIEW_IDS = ["three-exits", "normal-or-emergency"] as const;
export type GsmPreviewId = (typeof GSM_PREVIEW_IDS)[number];

export type GsmPreview = {
  id: GsmPreviewId;
  title: string;
  videoUrl: string;
  posterUrl: string;
  /** False for clips whose file has no audio track. */
  hasSound: boolean;
  originalUrl?: string;
};

export const GSM_PREVIEWS: GsmPreview[] = [
  { id: "three-exits", title: "Roundabouts · 1st, 2nd & 3rd exit", videoUrl: threeExits.url, posterUrl: threeExitsPoster.url, hasSound: false, originalUrl: "https://www.tiktok.com/@gsm.drivingschool/video/7718702863530069270" },
  { id: "normal-or-emergency", title: "Normal stop or emergency?", videoUrl: normalOrEmergency.url, posterUrl: normalOrEmergencyPoster.url, hasSound: true },
];

export function isGsmPreviewId(value: unknown): value is GsmPreviewId {
  return typeof value === "string" && (GSM_PREVIEW_IDS as readonly string[]).includes(value);
}

/** Four owner-requested positions; unverified originals never become clickable placeholders. */
export const GSM_VIDEO_CHOICES: { key: string; title: string; clipId: GsmPreviewId | null }[] = [
  { key: "lane-corridor", title: "Roundabouts · 1st, 2nd & 3rd exit", clipId: "three-exits" },
  { key: "approaching-on-red", title: "Approaching on red", clipId: null },
  { key: "spot-the-mistake", title: "Spot the mistake", clipId: null },
  { key: "normal-or-emergency", title: "Normal stop or emergency?", clipId: "normal-or-emergency" },
];
export const GSM_HOME_PREVIEWS = GSM_PREVIEWS.filter((clip) => clip.id === "three-exits");
export function availableGsmVideos() {
  return GSM_VIDEO_CHOICES.flatMap((choice) => {
    const clip = GSM_PREVIEWS.find((item) => item.id === choice.clipId);
    return clip ? [clip] : [];
  });
}
