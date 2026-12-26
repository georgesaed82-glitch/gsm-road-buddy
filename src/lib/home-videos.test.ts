import { describe, expect, it } from "vitest";
import { HOME_VIDEO_SLOTS } from "./home-videos";
import { HIDDEN_GSM_VIDEO_IDS } from "./gsm-videos";

describe("Home videos", () => {
  it("holds exactly three positions in the owner's order", () => {
    expect(HOME_VIDEO_SLOTS.map((slot) => slot.key)).toEqual(["three-exits", "traffic-lights-start-here", "overtaking-start-here"]);
  });

  it("leads with the hosted roundabout exits clip and its confirmed full original for sound", () => {
    const first = HOME_VIDEO_SLOTS[0];
    if (first?.kind !== "hosted") throw new Error("first slot must be the hosted clip");
    expect(first.preview.title).toBe("Roundabouts · 1st, 2nd & 3rd exit");
    expect(first.original.id).toBe("7718702863530069270");
  });

  it("keeps the unconfirmed traffic lights introduction as a named place with no video or id", () => {
    expect(HOME_VIDEO_SLOTS[1]).toEqual({ kind: "awaited", key: "traffic-lights-start-here", title: "Traffic lights · Start Here", series: "Free introduction" });
  });

  it("plays the confirmed Overtaking & Blind Spots introduction, not a dual carriageway or hidden post", () => {
    const third = HOME_VIDEO_SLOTS[2];
    if (third?.kind !== "video") throw new Error("third slot must be a TikTok original");
    expect(third.video.id).toBe("7723253166040419617");
    expect(third.video.title).not.toMatch(/dual carriageway|motorway/i);
    expect(HIDDEN_GSM_VIDEO_IDS).not.toContain(third.video.id);
  });
});
