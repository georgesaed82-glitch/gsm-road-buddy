import { describe, expect, it } from "vitest";
import { GSM_VIDEOS, HIDDEN_GSM_VIDEO_IDS, getTikTokPlayerUrl, isShownGsmVideoId } from "./gsm-videos";
import { BUSINESS } from "./business";

describe("GSM video gallery", () => {
  it("shows exactly six full TikTok originals once each, led by the 1st, 2nd & 3rd exit corridor film", () => {
    expect(GSM_VIDEOS.map((v) => v.id)).toEqual([
      "7718702863530069270",
      "7696620494983826710",
      "7708640405113343254",
      "7696773192702053654",
      "7721363804575091971",
      "7703251831257828631",
    ]);
    expect(new Set(GSM_VIDEOS.map((video) => video.coverUrl)).size).toBe(6);
    for (const video of GSM_VIDEOS) {
      expect(video.url).toBe(`https://www.tiktok.com/@gsm.drivingschool/video/${video.id}`);
      expect(video.label.length).toBeLessThanOrEqual(20);
    }
  });

  it("keeps the other roundabout posts the owner hid off the website", () => {
    expect([...HIDDEN_GSM_VIDEO_IDS].sort()).toEqual(["7703298255622442263", "7703636896378932502", "7704619639757720835", "7704971798529592598"]);
    for (const id of HIDDEN_GSM_VIDEO_IDS) {
      expect(GSM_VIDEOS.some((v) => v.id === id)).toBe(false);
      expect(isShownGsmVideoId(id)).toBe(false);
    }
  });

  it("uses the official player for the whole post and never forces it muted", () => {
    for (const video of GSM_VIDEOS) {
      const player = new URL(getTikTokPlayerUrl(video.id));
      expect(player.origin).toBe("https://www.tiktok.com");
      expect(player.pathname).toBe(`/player/v1/${video.id}`);
      expect(player.searchParams.get("autoplay")).toBe("1");
      expect(player.searchParams.has("muted")).toBe(false);
      expect(player.searchParams.get("fullscreen_button")).toBe("1");
      expect(player.searchParams.get("volume_control")).toBe("1");
    }
    expect(new URL(getTikTokPlayerUrl("7718702863530069270", { autoplay: false })).searchParams.get("autoplay")).toBe("0");
  });

  it("lists Instagram and TikTok but no YouTube among public profiles", () => {
    expect(BUSINESS.sameAs.some((u) => /youtu/i.test(u))).toBe(false);
    expect(BUSINESS.sameAs).toContain("https://www.instagram.com/gsm_driving_school_");
    expect(BUSINESS.sameAs).toContain("https://www.tiktok.com/@gsm.drivingschool");
  });
});
