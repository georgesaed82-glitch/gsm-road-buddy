import corridor from "@/assets/videos/gsm-tiktok-corridor-cover.jpg.asset.json";
import yellowBox from "@/assets/videos/gsm-tiktok-yellow-box-cover.jpg.asset.json";
import blockedRight from "@/assets/videos/gsm-tiktok-blocked-right-turn-cover.jpg.asset.json";
import topExits from "@/assets/videos/gsm-tiktok-top-exits-cover.jpg.asset.json";
import thirdExit from "@/assets/videos/gsm-tiktok-third-exit-cover.jpg.asset.json";
import indicators from "@/assets/videos/gsm-tiktok-indicators-cover.jpg.asset.json";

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

/**
 * Strict top six by views among all 139 posts returned by the official account list on 26 Dec 2026.
 * The owner chose this over the varied six; four roundabout films are intentionally included.
 * Covers are each post's own official cover. Fallback order preserves the verified ranking.
 * Add or swap a post only with an id confirmed the same way, never from a guess.
 */
const CURATED: GsmVideo[] = [
  gsmTikTokVideo("7720677467043679510", "Roundabouts: 1st, 2nd & 3rd exit", "1st, 2nd & 3rd exit", topExits.url),
  gsmTikTokVideo("7718702863530069270", "Roundabouts made simple: illuminated lane guides", "Lane guides", corridor.url),
  gsmTikTokVideo("7720021898142207254", "Third exit: pass or fail with a car alongside?", "Third exit", thirdExit.url),
  gsmTikTokVideo("7696620494983826710", "Yellow box: pass or fail?", "Yellow box", yellowBox.url),
  gsmTikTokVideo("7696223743735074070", "Roundabout indicators made simple", "Indicators", indicators.url),
  gsmTikTokVideo("7708640405113343254", "Blocked right turn: what would you do?", "Blocked right turn", blockedRight.url),
];

/** The TikTok originals shown on the website, each exactly once. */
export const GSM_VIDEOS: GsmVideo[] = CURATED.filter((v, i, all) => !HIDDEN_GSM_VIDEO_IDS.includes(v.id) && all.findIndex((x) => x.id === v.id) === i);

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
