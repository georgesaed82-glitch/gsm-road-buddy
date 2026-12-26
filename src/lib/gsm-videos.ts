import corridor from "@/assets/videos/gsm-tiktok-corridor-cover.jpg.asset.json";
import crossingsStart from "@/assets/videos/gsm-tiktok-crossings-start-here-cover.jpg.asset.json";
import overtakingStart from "@/assets/videos/gsm-tiktok-overtaking-start-here-cover.jpg.asset.json";
import seenCyclist from "@/assets/videos/gsm-tiktok-seen-the-cyclist-cover.jpg.asset.json";
import parkHere from "@/assets/videos/gsm-tiktok-would-you-park-here-cover.jpg.asset.json";

export type GsmVideo = {
  id: string;
  /** Full title, used for the viewer and accessible names. */
  title: string;
  /** Short label for tight spaces. */
  label: string;
  url: string;
  coverUrl: string;
};

export const gsmTikTokVideo = (id: string, title: string, label: string, coverUrl: string): GsmVideo => ({
  id,
  title,
  label,
  url: `https://www.tiktok.com/@gsm.drivingschool/video/${id}`,
  coverUrl,
});

/**
 * Roundabout posts the owner has hidden from the website. They stay on TikTok, but are never listed,
 * ranked, queried or given a view figure here: Roundabout lane corridors, Roundabout traffic lights,
 * Big spiral roundabout and Orthodox roundabouts. Do not show them again without the owner asking.
 * (Roundabouts Made Simple, 7718702863530069270, was restored by the owner on 26 Dec 2026.)
 */
export const HIDDEN_GSM_VIDEO_IDS: readonly string[] = [
  "7703298255622442263",
  "7704619639757720835",
  "7703636896378932502",
  "7704971798529592598",
];

/** A place in a video grid: a confirmed post, or a named place still waiting for its confirmed post. */
export type GsmVideoSlot =
  | { kind: "video"; key: string; video: GsmVideo }
  | { kind: "awaited"; key: string; title: string; series: string };

/** The red lane-corridor film: Roundabouts made simple, 1st, 2nd & 3rd exit (posted 13 Dec 2026). */
export const CORRIDOR_VIDEO = gsmTikTokVideo("7718702863530069270", "Roundabouts: 1st, 2nd & 3rd exit lane corridors", "Roundabout exits", corridor.url);
/** GSM Premier Plus free introduction, Overtaking & Blind Spots | Start Here (posted 25 Dec 2026). */
export const OVERTAKING_START_VIDEO = gsmTikTokVideo("7723253166040419617", "Overtaking & Blind Spots · Start Here", "Overtaking: Start Here", overtakingStart.url);
/**
 * The latest free "Start Here" introduction for traffic lights. It was not among the 141 posts the official
 * account list returned on 26 Dec 2026, so the place stays named and empty. Once the owner supplies the post,
 * replace this with { kind: "video", key: "traffic-lights-start-here", video: gsmTikTokVideo(<confirmed id>, …) }.
 */
export const TRAFFIC_LIGHTS_START_SLOT: GsmVideoSlot = { kind: "awaited", key: "traffic-lights-start-here", title: "Traffic lights · Start Here", series: "Free introduction" };

/**
 * The Videos page: six handpicked newest lessons in the owner's fixed order (26 Dec 2026). Never ranked by
 * views or popularity. Every post id, date and cover was confirmed in the official TikTok account list;
 * add or swap a post only with an id confirmed the same way, never from a guess.
 */
export const GSM_VIDEO_SLOTS: GsmVideoSlot[] = [
  { kind: "video", key: "corridor", video: CORRIDOR_VIDEO },
  // Free introduction to Pedestrian Crossings; its "Start Here" cover shows the zebra crossing (posted 26 Dec 2026).
  { kind: "video", key: "zebra-crossing", video: gsmTikTokVideo("7723734854558420263", "Zebra crossing · Pedestrian Crossings: Start Here", "Zebra crossing", crossingsStart.url) },
  TRAFFIC_LIGHTS_START_SLOT,
  { kind: "video", key: "overtaking-start-here", video: OVERTAKING_START_VIDEO },
  // Posted 26 Dec 2026 without a caption; titles are the lettering on each post's own cover.
  { kind: "video", key: "pass-or-fail-cyclist", video: gsmTikTokVideo("7723564809446280470", "Pass or fail? Seen the cyclist?", "Seen the cyclist?", seenCyclist.url) },
  { kind: "video", key: "pass-or-fail-parking", video: gsmTikTokVideo("7723709083823426838", "Pass or fail? Would you park here?", "Would you park here?", parkHere.url) },
];

/** The confirmed TikTok originals shown on the website, each exactly once. */
export const GSM_VIDEOS: GsmVideo[] = GSM_VIDEO_SLOTS
  .flatMap((slot) => (slot.kind === "video" ? [slot.video] : []))
  .filter((v, i, all) => !HIDDEN_GSM_VIDEO_IDS.includes(v.id) && all.findIndex((x) => x.id === v.id) === i);

/** True only for a post the website currently shows. */
export const isShownGsmVideoId = (id: string) => GSM_VIDEOS.some((v) => v.id === id);

/**
 * TikTok's official embed player for one whole post. Sound is never forced off: there is no muted parameter,
 * so the post plays with its voice wherever the browser allows it after the visitor's tap.
 */
export function getTikTokPlayerUrl(videoId: string, options: { autoplay?: boolean } = {}) {
  const params = new URLSearchParams({
    autoplay: options.autoplay === false ? "0" : "1",
    controls: "1",
    progress_bar: "1",
    play_button: "1",
    volume_control: "1",
    fullscreen_button: "1",
    timestamp: "1",
    loop: "0",
    rel: "0",
    music_info: "0",
    description: "0",
  });
  return `https://www.tiktok.com/player/v1/${videoId}?${params.toString()}`;
}
