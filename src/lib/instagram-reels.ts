import threeExits from "@/assets/reels/three-exits.mp4.asset.json";
import threeExitsPoster from "@/assets/reels/three-exits-poster.jpg.asset.json";
import secondSignal from "@/assets/reels/second-signal.mp4.asset.json";
import secondSignalPoster from "@/assets/reels/second-signal-poster.jpg.asset.json";
import passing from "@/assets/reels/would-you-pass.mp4.asset.json";
import passingPoster from "@/assets/reels/would-you-pass-poster.jpg.asset.json";

/**
 * GSM's own Instagram Reels, shown as the swipeable row in the Instagram showcase.
 *
 * To activate the row, add one entry per Reel below. Each needs the actual GSM video file
 * hosted by this site (upload the MP4, then use the `.url` of its `.asset.json` pointer).
 * `posterUrl` (a still from the same video) and `permalink` (the Reel's own Instagram link)
 * are optional. While this list is empty the Instagram profile preview is shown instead.
 *
 * Example:
 *   import reel01 from "@/assets/reels/gsm-reel-01.mp4.asset.json";
 *   import poster01 from "@/assets/reels/gsm-reel-01-poster.jpg.asset.json";
 *   { id: "reel-01", title: "Mirror checks", videoUrl: reel01.url, posterUrl: poster01.url,
 *     permalink: "https://www.instagram.com/reel/XXXXXXXXXXX/" }
 */
export type InstagramReel = {
  id: string;
  title: string;
  videoUrl: string;
  posterUrl?: string;
  permalink?: string;
};

/** Curated owner-authorised GSM previews, not a live Instagram feed. */
export const GSM_INSTAGRAM_REELS: InstagramReel[] = [
  { id: "three-exits", title: "Three exits", videoUrl: threeExits.url, posterUrl: threeExitsPoster.url },
  { id: "second-signal", title: "Second signal", videoUrl: secondSignal.url, posterUrl: secondSignalPoster.url },
  { id: "would-you-pass", title: "Would you pass?", videoUrl: passing.url, posterUrl: passingPoster.url },
];

/** Site-hosted file path, or an HTTPS address. */
function isMediaUrl(value: string | undefined): value is string {
  if (!value) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

/** Only a real Instagram post or Reel link is ever shown as "View on Instagram". */
function isInstagramPermalink(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && /^(www\.)?instagram\.com$/.test(u.hostname) && /^\/(reel|reels|p)\/[\w-]+\/?$/.test(u.pathname);
  } catch { return false; }
}

/** Entries the row can really play: unique id, a title and a playable video address. */
export function usableInstagramReels(reels: InstagramReel[]): InstagramReel[] {
  const seen = new Set<string>();
  const out: InstagramReel[] = [];
  for (const r of reels) {
    if (!r.id || seen.has(r.id) || !r.title.trim() || !isMediaUrl(r.videoUrl)) continue;
    seen.add(r.id);
    out.push({
      id: r.id,
      title: r.title.trim(),
      videoUrl: r.videoUrl,
      ...(isMediaUrl(r.posterUrl) ? { posterUrl: r.posterUrl } : {}),
      ...(isInstagramPermalink(r.permalink) ? { permalink: r.permalink } : {}),
    });
  }
  return out;
}
