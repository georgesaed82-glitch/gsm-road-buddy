import cover01 from "@/assets/videos/gsm-tiktok-video-01-cover.jpg.asset.json";
import cover03 from "@/assets/videos/gsm-tiktok-video-03-cover.jpg.asset.json";
import cover04 from "@/assets/videos/gsm-tiktok-video-04-cover.jpg.asset.json";
import cover05 from "@/assets/videos/gsm-tiktok-video-05-cover.jpg.asset.json";
import cover07 from "@/assets/videos/gsm-tiktok-video-07-cover.jpg.asset.json";
import cover10 from "@/assets/videos/gsm-tiktok-video-10-cover.jpg.asset.json";

export type GsmVideo = {
  id: string;
  title: string;
  url: string;
  coverUrl: string;
};

const video = (id: string, title: string, coverUrl: string): GsmVideo => ({
  id,
  title,
  url: `https://www.tiktok.com/@gsm.drivingschool/video/${id}`,
  coverUrl,
});

/**
 * Posts the owner has hidden from the website (26 Dec 2026). They stay on TikTok and their cover files stay
 * in src/assets/videos, but they are never listed, ranked, queried or given a view figure here:
 * Roundabouts Made Simple, Roundabout lane corridors, Roundabout traffic lights, Big spiral roundabout
 * and Orthodox roundabouts. Do not show them again without the owner asking.
 */
export const HIDDEN_GSM_VIDEO_IDS: readonly string[] = [
  "7718702863530069270",
  "7703298255622442263",
  "7704619639757720835",
  "7703636896378932502",
  "7704971798529592598",
];

const CURATED: GsmVideo[] = [
  video("7706319824313535766", "Police approaching: hold your lane?", cover01.url),
  video("7698796083597626646", "Mirror system", cover03.url),
  video("7703251831257828631", "21-tonne lorry: wait or go?", cover04.url),
  video("7705516166466391318", "Big lorry: join or wait?", cover05.url),
  video("7702581345331023126", "Red light, blue lights", cover07.url),
  video("7696773192702053654", "Speed limit: pass or fail?", cover10.url),
];

/** The TikTok originals shown on the website, each exactly once, in the owner's order. */
export const GSM_VIDEOS: GsmVideo[] = CURATED.filter((v, i, all) => !HIDDEN_GSM_VIDEO_IDS.includes(v.id) && all.findIndex((x) => x.id === v.id) === i);

/** True only for a post the website currently shows. */
export const isShownGsmVideoId = (id: string) => GSM_VIDEOS.some((v) => v.id === id);

export function getTikTokPlayerUrl(videoId: string) {
  const params = new URLSearchParams({
    embed_from: "oembed",
    music_info: "1",
    description: "1",
    autoplay: "1",
    muted: "1",
  });
  return `https://www.tiktok.com/player/v1/${videoId}?${params.toString()}`;
}
