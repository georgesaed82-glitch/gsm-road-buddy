import { GSM_PREVIEWS, type GsmPreview } from "./gsm-previews";
import { CORRIDOR_VIDEO, OVERTAKING_START_VIDEO, TRAFFIC_LIGHTS_START_SLOT, type GsmVideo } from "./gsm-videos";

/**
 * Home's three compact videos, shown together in one three-column row, in the owner's order (26 Dec 2026):
 * 1. the site-hosted "Roundabouts · 1st, 2nd & 3rd exit" clip (silent file; its full TikTok original gives the sound),
 * 2. the latest free "Start Here" introduction for traffic lights,
 * 3. the latest free "Start Here" introduction for Overtaking & Blind Spots.
 * A place whose post is not confirmed through the official TikTok account list is "awaited": it keeps its
 * position, clearly named, and never gets a substitute video or a guessed id.
 */
export type HomeVideoSlot =
  | { kind: "hosted"; key: string; preview: GsmPreview; original: GsmVideo }
  | { kind: "video"; key: string; video: GsmVideo }
  | { kind: "awaited"; key: string; title: string; series: string };

const hosted = GSM_PREVIEWS.find((p) => p.id === "three-exits");

export const HOME_VIDEO_SLOTS: HomeVideoSlot[] = [
  ...(hosted && hosted.originalUrl === CORRIDOR_VIDEO.url ? [{ kind: "hosted" as const, key: "three-exits", preview: hosted, original: CORRIDOR_VIDEO }] : []),
  TRAFFIC_LIGHTS_START_SLOT,
  { kind: "video", key: "overtaking-start-here", video: OVERTAKING_START_VIDEO },
];
