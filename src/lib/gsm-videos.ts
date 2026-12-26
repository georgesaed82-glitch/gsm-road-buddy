import corridor from "@/assets/videos/gsm-tiktok-corridor-cover.jpg.asset.json";
import yellowBox from "@/assets/videos/gsm-tiktok-yellow-box-cover.jpg.asset.json";
import blockedRight from "@/assets/videos/gsm-tiktok-blocked-right-turn-cover.jpg.asset.json";
import speedLimit from "@/assets/videos/gsm-tiktok-speed-limit-cover.jpg.asset.json";
import spotMistake from "@/assets/videos/gsm-tiktok-spot-the-mistake-cover.jpg.asset.json";
import lorry from "@/assets/videos/gsm-tiktok-lorry-cover.jpg.asset.json";

export type GsmVideo = {
  id: string;
  /** Full title, used for the viewer and accessible names. */
  title: string;
  /** Short tile label that stays readable in a three-column grid on a 320px phone. */
  label: string;
  url: string;
  coverUrl: string;
};

const video = (id: string, title: string, label: string, coverUrl: string): GsmVideo => ({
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
 * Exactly six full original posts for the Videos page. Every id, cover and view figure here was confirmed
 * on 26 Dec 2026 from the official TikTok connection for @gsm.drivingschool; covers are the posts' own covers.
 * Add or swap a post only with an id confirmed the same way, never from a guess.
 */
const CURATED: GsmVideo[] = [
  video("7718702863530069270", "Roundabouts made simple: 1st, 2nd & 3rd exit", "1st, 2nd & 3rd exit", corridor.url),
  video("7696620494983826710", "Yellow box: pass or fail?", "Yellow box", yellowBox.url),
  video("7708640405113343254", "Blocked right turn: what would you do?", "Blocked right turn", blockedRight.url),
  video("7696773192702053654", "Speed limit: pass or fail?", "Speed limit", speedLimit.url),
  video("7721363804575091971", "Can you spot the mistake? Turning right at a yellow box", "Spot the mistake", spotMistake.url),
  video("7703251831257828631", "21-tonne lorry: wait or go?", "21-tonne lorry", lorry.url),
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
