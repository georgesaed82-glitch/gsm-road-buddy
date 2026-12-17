import { describe, expect, it } from "vitest";
import { FEATURED_GSM_VIDEO, GALLERY_GSM_VIDEOS, GSM_VIDEOS, getTikTokPlayerUrl } from "./gsm-videos";
import { BUSINESS } from "./business";

describe("GSM video gallery", () => {
  it("contains exactly ten distinct public GSM video URLs", () => {
    expect(GSM_VIDEOS).toHaveLength(10);
    expect(new Set(GSM_VIDEOS.map((video) => video.id)).size).toBe(10);
    expect(new Set(GSM_VIDEOS.map((video) => video.url)).size).toBe(10);
    for (const video of GSM_VIDEOS) {
      expect(video.url).toBe(`https://www.tiktok.com/@gsm.drivingschool/video/${video.id}`);
    }
  });

  it("always starts the official player muted", () => {
    for (const video of GSM_VIDEOS) {
      const player = new URL(getTikTokPlayerUrl(video.id));
      expect(player.origin).toBe("https://www.tiktok.com");
      expect(player.pathname).toBe(`/player/v1/${video.id}`);
      expect(player.searchParams.get("autoplay")).toBe("1");
      expect(player.searchParams.get("muted")).toBe("1");
    }
  });

  it("features Roundabouts Made Simple as an eleventh video and keeps all ten gallery videos", () => {
    expect(FEATURED_GSM_VIDEO.id).toBe("7718702863530069270");
    expect(FEATURED_GSM_VIDEO.title).toBe("Roundabouts Made Simple — 1st, 2nd & 3rd Exit");
    expect(FEATURED_GSM_VIDEO.url).toBe("https://www.tiktok.com/@gsm.drivingschool/video/7718702863530069270");
    expect(new URL(getTikTokPlayerUrl(FEATURED_GSM_VIDEO.id)).pathname).toBe("/player/v1/7718702863530069270");
    expect(GALLERY_GSM_VIDEOS).toEqual(GSM_VIDEOS);
    expect(GALLERY_GSM_VIDEOS).toHaveLength(10);
    // "Roundabout lane corridors" is back in its ordinary second gallery position.
    expect(GALLERY_GSM_VIDEOS[1]?.id).toBe("7703298255622442263");
    expect(GALLERY_GSM_VIDEOS[1]?.title).toBe("Roundabout lane corridors");
    expect(GALLERY_GSM_VIDEOS[0]?.title.startsWith("Police approaching")).toBe(true);
    const all = [FEATURED_GSM_VIDEO, ...GALLERY_GSM_VIDEOS];
    expect(new Set(all.map((v) => v.id)).size).toBe(11);
    expect(new Set(all.map((v) => v.coverUrl)).size).toBe(11);
  });

  it("lists Instagram and TikTok but no YouTube among public profiles", () => {
    expect(BUSINESS.sameAs.some((u) => /youtu/i.test(u))).toBe(false);
    expect(BUSINESS.sameAs).toContain("https://www.instagram.com/gsm_driving_school_");
    expect(BUSINESS.sameAs).toContain("https://www.tiktok.com/@gsm.drivingschool");
  });
});
