import { describe, expect, it } from "vitest";
import { GSM_VIDEOS, HIDDEN_GSM_VIDEO_IDS, getTikTokPlayerUrl, isShownGsmVideoId } from "./gsm-videos";
import { BUSINESS } from "./business";

describe("GSM video gallery", () => {
  it("shows exactly the six kept TikTok originals once each, led by the police clip", () => {
    expect(GSM_VIDEOS.map((v) => v.title)).toEqual([
      "Police approaching: hold your lane?",
      "Mirror system",
      "21-tonne lorry: wait or go?",
      "Big lorry: join or wait?",
      "Red light, blue lights",
      "Speed limit: pass or fail?",
    ]);
    expect(new Set(GSM_VIDEOS.map((video) => video.id)).size).toBe(6);
    expect(new Set(GSM_VIDEOS.map((video) => video.coverUrl)).size).toBe(6);
    for (const video of GSM_VIDEOS) {
      expect(video.url).toBe(`https://www.tiktok.com/@gsm.drivingschool/video/${video.id}`);
    }
  });

  it("never lists a roundabout post the owner hid from the website", () => {
    expect([...HIDDEN_GSM_VIDEO_IDS].sort()).toEqual(["7703298255622442263", "7703636896378932502", "7704619639757720835", "7704971798529592598", "7718702863530069270"]);
    for (const id of HIDDEN_GSM_VIDEO_IDS) {
      expect(GSM_VIDEOS.some((v) => v.id === id)).toBe(false);
      expect(isShownGsmVideoId(id)).toBe(false);
    }
    for (const video of GSM_VIDEOS) expect(video.title).not.toMatch(/roundabout/i);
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

  it("lists Instagram and TikTok but no YouTube among public profiles", () => {
    expect(BUSINESS.sameAs.some((u) => /youtu/i.test(u))).toBe(false);
    expect(BUSINESS.sameAs).toContain("https://www.instagram.com/gsm_driving_school_");
    expect(BUSINESS.sameAs).toContain("https://www.tiktok.com/@gsm.drivingschool");
  });
});
