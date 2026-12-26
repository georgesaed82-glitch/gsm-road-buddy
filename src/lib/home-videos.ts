import overtakingStart from "@/assets/videos/gsm-tiktok-overtaking-start-here-cover.jpg.asset.json";
import { GSM_PREVIEWS, type GsmPreview } from "./gsm-previews";
import { GSM_VIDEOS, gsmTikTokVideo, type GsmVideo } from "./gsm-videos";

/**
 * Home's three-video carousel, in the owner's order (26 Dec 2026):
 * 1. the site-hosted "Roundabouts · 1st, 2nd & 3rd exit" clip (silent file; its full TikTok original gives the sound),
 * 2. the latest free "Start Here" introduction for traffic lights,
 * 3. the latest free "Start Here" introduction for Overtaking & Blind Spots.
 * A slot whose post is not confirmed through the official TikTok account list is "awaited": it keeps its
 * place, clearly named, and never gets a substitute video or a guessed id.
 */
export type HomeVideoSlot =
  | { kind: "hosted"; key: string; preview: GsmPreview; original: GsmVideo }
  | { kind: "tiktok"; key: string; video: GsmVideo }
  | { kind: "awaited"; key: string; title: string; series: string };

const hosted = GSM_PREVIEWS.find((p) => p.id === "three-exits");
const hostedOriginal = GSM_VIDEOS.find((v) => hosted?.originalUrl === v.url);

export const HOME_VIDEO_SLOTS: HomeVideoSlot[] = [
  ...(hosted && hostedOriginal ? [{ kind: "hosted" as const, key: "three-exits", preview: hosted, original: hostedOriginal }] : []),
  // Not in the official account list on 26 Dec 2026. Replace with { kind: "tiktok", video: gsmTikTokVideo(<confirmed id>, …) }.
  { kind: "awaited", key: "traffic-lights-start-here", title: "Traffic lights · Start Here", series: "Free introduction" },
  {
    kind: "tiktok",
    key: "overtaking-start-here",
    video: gsmTikTokVideo("7723253166040419617", "Overtaking & Blind Spots · Start Here", "Overtaking: Start Here", overtakingStart.url),
  },
];
