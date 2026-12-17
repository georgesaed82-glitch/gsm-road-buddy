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

  it("features the first roundabout lesson and never repeats it in the gallery", () => {
    expect(FEATURED_GSM_VIDEO.id).toBe("7703298255622442263");
    expect(FEATURED_GSM_VIDEO.title).toBe("Roundabout lane corridors");
    expect(FEATURED_GSM_VIDEO.url).toBe("https://www.tiktok.com/@gsm.drivingschool/video/7703298255622442263");
    expect(GALLERY_GSM_VIDEOS).toHaveLength(9);
    expect(GALLERY_GSM_VIDEOS.some((v) => v.id === FEATURED_GSM_VIDEO.id)).toBe(false);
    expect(GALLERY_GSM_VIDEOS.some((v) => v.title.startsWith("Police approaching"))).toBe(true);
    const all = new Set([FEATURED_GSM_VIDEO, ...GALLERY_GSM_VIDEOS].map((v) => v.id));
    expect(all.size).toBe(10);
  });

  it("lists Instagram and TikTok but no YouTube among public profiles", () => {
    expect(BUSINESS.sameAs.some((u) => /youtu/i.test(u))).toBe(false);
    expect(BUSINESS.sameAs).toContain("https://www.instagram.com/gsm_driving_school_");
    expect(BUSINESS.sameAs).toContain("https://www.tiktok.com/@gsm.drivingschool");
  });
});
