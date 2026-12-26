import { describe, expect, it } from "vitest";
import { GSM_VIDEOS, GSM_VIDEO_SLOTS, HIDDEN_GSM_VIDEO_IDS, getTikTokPlayerUrl, isShownGsmVideoId } from "./gsm-videos";
import { BUSINESS } from "./business";

describe("GSM video gallery", () => {
  it("holds the owner's six handpicked places in fixed order, never ranked by views", () => {
    expect(GSM_VIDEO_SLOTS.map((slot) => [slot.key, slot.kind === "video" ? slot.video.id : null])).toEqual([
      ["roundabouts", "7720677467043679510"],
      ["turning-right-yellow-box", "7721363804575091971"],
      ["two-lanes-yellow-box", "7721497493439040790"],
      ["overtaking-start-here", "7723253166040419617"],
      ["zebra-crossing", "7723734854558420263"],
      ["turning-right-minor-major", "7721101729579715862"],
    ]);
  });

  it("lists each confirmed post once with its own cover and exact post link", () => {
    expect(GSM_VIDEOS).toHaveLength(6);
    expect(new Set(GSM_VIDEOS.map((video) => video.id)).size).toBe(6);
    expect(new Set(GSM_VIDEOS.map((video) => video.coverUrl)).size).toBe(6);
    for (const video of GSM_VIDEOS) {
      expect(video.url).toBe(`https://www.tiktok.com/@gsm.drivingschool/video/${video.id}`);
      expect(video.label.length).toBeLessThanOrEqual(22);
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
