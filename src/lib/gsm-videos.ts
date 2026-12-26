import minorMajor from "@/assets/videos/gsm-tiktok-minor-major-road.jpg.asset.json";
import roundabouts from "@/assets/videos/gsm-tiktok-top-exits-cover.jpg.asset.json";
import turningRight from "@/assets/videos/gsm-tiktok-turning-right-yellow-box.jpg.asset.json";
import twoLanes from "@/assets/videos/gsm-tiktok-two-lanes-yellow-box.jpg.asset.json";
import crossingsStart from "@/assets/videos/gsm-tiktok-crossings-start-here-cover.jpg.asset.json";
import overtakingStart from "@/assets/videos/gsm-tiktok-overtaking-start-here-cover.jpg.asset.json";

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

/** Owner's screenshot-matched pinned original, posted 18 Dec 2026; not the older hosted corridor clip. */
export const ROUNDABOUTS_VIDEO = gsmTikTokVideo("7720677467043679510", "Roundabouts · 1st, 2nd & 3rd exit", "Roundabout exits", roundabouts.url);
export const TURNING_RIGHT_VIDEO = gsmTikTokVideo("7721363804575091971", "Can you spot the mistake? Turning right · Yellow box junction", "Turning right", turningRight.url);
export const TWO_LANES_VIDEO = gsmTikTokVideo("7721497493439040790", "Can you spot the mistake? Two lanes · Yellow box junction", "Two lanes", twoLanes.url);
export const OVERTAKING_START_VIDEO = gsmTikTokVideo("7723253166040419617", "Overtaking & Blind Spots · Start Here", "Overtaking: Start Here", overtakingStart.url);
export const ZEBRA_START_VIDEO = gsmTikTokVideo("7723734854558420263", "Zebra Crossing · Start Here", "Zebra: Start Here", crossingsStart.url);

export const MINOR_MAJOR_VIDEO = gsmTikTokVideo("7721101729579715862", "Can you spot the mistake? Turning right · Minor road to major road", "Minor to major road", minorMajor.url);

/** Official metadata checked 26 Dec 2026, 23:41 UTC. Used only as a dated ranking fallback, never as live figures. */
export const GSM_VERIFIED_VIDEO_SNAPSHOT = {
  checkedAt: "2026-12-26T23:41:50Z",
  posts: {
    "7720677467043679510": { views: 393448, postedAt: "2026-12-18" },
    "7721363804575091971": { views: 11938, postedAt: "2026-12-20" },
    "7721497493439040790": { views: 3521, postedAt: "2026-12-20" },
    "7723253166040419617": { views: 355, postedAt: "2026-12-25" },
    "7721101729579715862": { views: 3408, postedAt: "2026-12-19" },
    "7723734854558420263": { views: 77, postedAt: "2026-12-26" },
  } satisfies Record<string, { views: number; postedAt: string }>,
};

/** Final owner selection (23:41 UTC): fixed screenshot order, never sorted by account popularity. */
export const GSM_VIDEO_SLOTS: GsmVideoSlot[] = [
  { kind: "video", key: "roundabouts", video: ROUNDABOUTS_VIDEO },
  { kind: "video", key: "turning-right-yellow-box", video: TURNING_RIGHT_VIDEO },
  { kind: "video", key: "two-lanes-yellow-box", video: TWO_LANES_VIDEO },
  { kind: "video", key: "overtaking-start-here", video: OVERTAKING_START_VIDEO },
  { kind: "video", key: "zebra-crossing", video: ZEBRA_START_VIDEO },
  { kind: "video", key: "turning-right-minor-major", video: MINOR_MAJOR_VIDEO },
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
