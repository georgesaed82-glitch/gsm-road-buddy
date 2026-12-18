import { describe, expect, it } from "vitest";
import { GSM_INSTAGRAM_REELS, usableInstagramReels } from "./instagram-reels";

describe("Instagram Reel row media", () => {
  it("keeps only entries with a playable video, and drops duplicates", () => {
    const out = usableInstagramReels([
      { id: "a", title: "Mirrors", videoUrl: "/__l5e/assets-v1/x/a.mp4" },
      { id: "a", title: "Duplicate", videoUrl: "/__l5e/assets-v1/x/b.mp4" },
      { id: "b", title: "No video", videoUrl: "" },
      { id: "c", title: "Insecure", videoUrl: "http://example.com/c.mp4" },
      { id: "d", title: "  ", videoUrl: "/d.mp4" },
      { id: "e", title: "Hosted", videoUrl: "https://cdn.example.com/e.mp4" },
    ]);
    expect(out.map((r) => r.id)).toEqual(["a", "e"]);
  });

  it("shows a Reel link only for a real Instagram post or Reel address", () => {
    const [ok, tiktok, profile] = usableInstagramReels([
      { id: "1", title: "A", videoUrl: "/a.mp4", permalink: "https://www.instagram.com/reel/Cabc_12-x/" },
      { id: "2", title: "B", videoUrl: "/b.mp4", permalink: "https://www.tiktok.com/@gsm.drivingschool/video/1" },
      { id: "3", title: "C", videoUrl: "/c.mp4", permalink: "https://www.instagram.com/gsm_driving_school_" },
    ]);
    expect(ok?.permalink).toBe("https://www.instagram.com/reel/Cabc_12-x/");
    expect(tiktok?.permalink).toBeUndefined();
    expect(profile?.permalink).toBeUndefined();
  });

  it("uses George's three authorised previews in order, each with its own poster and no invented post links", () => {
    expect(GSM_INSTAGRAM_REELS.map((r) => [r.id, r.title])).toEqual([
      ["three-exits", "Three exits"], ["second-signal", "Second signal"], ["would-you-pass", "Would you pass?"],
    ]);
    for (const reel of GSM_INSTAGRAM_REELS) {
      expect(reel.videoUrl).toContain(`${reel.id}.mp4`);
      expect(reel.posterUrl).toContain(`${reel.id}-poster.jpg`);
      expect(reel.permalink).toBeUndefined();
    }
  });

  it("every saved Reel is usable", () => {
    expect(usableInstagramReels(GSM_INSTAGRAM_REELS)).toHaveLength(GSM_INSTAGRAM_REELS.length);
  });
});
