import stopOrGo from "@/assets/reels/stop-or-go.mp4.asset.json";
import stopOrGoPoster from "@/assets/reels/stop-or-go-poster.jpg.asset.json";
import normalOrEmergency from "@/assets/reels/normal-or-emergency.mp4.asset.json";
import normalOrEmergencyPoster from "@/assets/reels/normal-or-emergency-poster.jpg.asset.json";
import { GSM_INSTAGRAM_REELS } from "./instagram-reels";

/**
 * Owner-approved free GSM previews that play on this site without a TikTok login.
 * They are site-hosted clips, not TikTok posts: they never carry TikTok view figures.
 * These ids are also the only ids the website-play counter accepts.
 */
export const GSM_PREVIEW_IDS = ["stop-or-go", "normal-or-emergency", "three-exits", "second-signal", "would-you-pass"] as const;
export type GsmPreviewId = (typeof GSM_PREVIEW_IDS)[number];

export type GsmPreview = {
  id: GsmPreviewId;
  title: string;
  videoUrl: string;
  posterUrl: string;
  /** False for clips whose file has no audio track. */
  hasSound: boolean;
};

const reel = (id: GsmPreviewId): GsmPreview[] => {
  const r = GSM_INSTAGRAM_REELS.find((x) => x.id === id);
  return r?.posterUrl ? [{ id, title: r.title, videoUrl: r.videoUrl, posterUrl: r.posterUrl, hasSound: false }] : [];
};

export const GSM_PREVIEWS: GsmPreview[] = [
  { id: "stop-or-go", title: "Would you stop or go?", videoUrl: stopOrGo.url, posterUrl: stopOrGoPoster.url, hasSound: true },
  { id: "normal-or-emergency", title: "Normal stop or emergency?", videoUrl: normalOrEmergency.url, posterUrl: normalOrEmergencyPoster.url, hasSound: true },
  ...reel("three-exits"),
  ...reel("second-signal"),
  ...reel("would-you-pass"),
];

export function isGsmPreviewId(value: unknown): value is GsmPreviewId {
  return typeof value === "string" && (GSM_PREVIEW_IDS as readonly string[]).includes(value);
}
