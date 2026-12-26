import { describe, expect, it } from "vitest";
import { GSM_PREVIEWS, GSM_PREVIEW_IDS, GSM_HOME_PREVIEWS, GSM_VIDEO_CHOICES, availableGsmVideos, isGsmPreviewId, type GsmPreviewId } from "./gsm-previews";
import { PLAYS_PER_MINUTE_CAP, createPlayMeter, nextPlayState, parsePlayState, recordPlay, websitePlayKey, type PlayState, type PlayStore } from "./website-plays";

function memoryStore() {
  const rows = new Map<string, PlayState>();
  const store: PlayStore = {
    async read(id) { return rows.get(id) ?? null; },
    async write(id, previous, next) {
      const current = rows.get(id) ?? null;
      if ((current?.count ?? null) !== (previous?.count ?? null)) return false;
      rows.set(id, next);
      return true;
    },
  };
  return { rows, store };
}

/** Feeds the meter ordinary quarter-second playback steps. */
function play(meter: ReturnType<typeof createPlayMeter>, id: string, from: number, seconds: number, eligible = true) {
  let fired = 0;
  for (let t = from; t <= from + seconds + 1e-9; t += 0.25) if (meter.add(id, t, eligible)) fired++;
  return fired;
}

describe("free previews", () => {
  it("keeps exactly the two verified site-hosted selections", () => {
    expect(GSM_PREVIEWS.map((p) => p.title)).toEqual(["Roundabouts · 1st, 2nd & 3rd exit", "Normal stop or emergency?"]);
    expect(GSM_PREVIEWS.map((p) => p.id)).toEqual([...GSM_PREVIEW_IDS]);
    for (const p of GSM_PREVIEWS) {
      expect(p.videoUrl.startsWith("/__l5e/assets-v1/")).toBe(true);
      expect(p.posterUrl.startsWith("/__l5e/assets-v1/")).toBe(true);
    }
  });

  it("shows only the restored lane-corridor film on Home", () => {
    expect(GSM_HOME_PREVIEWS.map((clip) => clip.id)).toEqual(["three-exits"]);
    expect(GSM_HOME_PREVIEWS[0]?.hasSound).toBe(false);
    expect(GSM_HOME_PREVIEWS[0]?.originalUrl).toBe("https://www.tiktok.com/@gsm.drivingschool/video/7718702863530069270");
  });

  it("keeps four requested positions but hides unverified slots without substitutes", () => {
    expect(GSM_VIDEO_CHOICES.map((choice) => choice.key)).toEqual(["lane-corridor", "approaching-on-red", "spot-the-mistake", "normal-or-emergency"]);
    expect(availableGsmVideos().map((clip) => clip.id)).toEqual(["three-exits", "normal-or-emergency"]);
    expect(GSM_VIDEO_CHOICES.filter((choice) => choice.clipId === null).map((choice) => choice.title)).toEqual(["Approaching on red", "Spot the mistake"]);
  });

  it("accepts only the listed preview ids", () => {
    expect(isGsmPreviewId("normal-or-emergency")).toBe(true);
    expect(isGsmPreviewId("three-exits")).toBe(true);
    for (const bad of ["stop-or-go", "second-signal", "would-you-pass", "7718702863530069270", "social", "website_plays_normal-or-emergency", "", 3, null]) expect(isGsmPreviewId(bad)).toBe(false);
    expect(websitePlayKey("normal-or-emergency")).toBe("website_plays_normal-or-emergency");
  });
});

describe("website play meter", () => {
  it("counts once after three seconds of playback and never again", () => {
    const meter = createPlayMeter();
    expect(play(meter, "normal-or-emergency", 0, 2.75)).toBe(0);
    expect(play(meter, "normal-or-emergency", 3, 1)).toBe(1);
    expect(play(meter, "normal-or-emergency", 0, 15)).toBe(0);
  });

  it("counts the restored corridor once after three visible seconds", () => {
    const meter = createPlayMeter();
    expect(play(meter, "three-exits", 0, 2.75)).toBe(0);
    expect(play(meter, "three-exits", 3, 1)).toBe(1);
    expect(play(meter, "three-exits", 0, 12)).toBe(0);
  });

  it("ignores page loads, clicks, seeks and playback that is not visible", () => {
    const meter = createPlayMeter();
    expect(meter.add("clip-a", 0, true)).toBe(false);
    expect(meter.add("clip-a", 12, true)).toBe(false);
    expect(meter.add("clip-a", 2, true)).toBe(false);
    expect(play(meter, "clip-a", 0, 10, false)).toBe(0);
    expect(play(meter, "clip-a", 0, 3.5)).toBe(1);
  });

  it("does not count a preview already counted in this browser session", () => {
    const meter = createPlayMeter(["clip-b"]);
    expect(play(meter, "clip-b", 0, 10)).toBe(0);
    expect(play(meter, "clip-c", 0, 4)).toBe(1);
    expect(meter.counted().sort()).toEqual(["clip-b", "clip-c"]);
  });
});

describe("website play totals", () => {
  const now = Date.parse("2026-12-25T12:00:00Z");

  it("starts from nothing: no invented starting count", () => {
    expect(parsePlayState(null)).toEqual({ count: 0, window_start: null, window_count: 0 });
    expect(parsePlayState({ count: -4, window_count: "x" }).count).toBe(0);
  });

  it("adds exactly one per play, also when visitors arrive together", async () => {
    const { rows, store } = memoryStore();
    const id: GsmPreviewId = "normal-or-emergency";
    expect(await recordPlay(store, id, now)).toBe(1);
    const results = await Promise.all([recordPlay(store, id, now + 1), recordPlay(store, id, now + 2), recordPlay(store, id, now + 3)]);
    expect(results.filter((r) => r !== null).sort()).toEqual([2, 3, 4]);
    expect(rows.get(id)?.count).toBe(4);
    expect(rows.has("clip-a")).toBe(false);
  });

  it("stops counting past the per-minute ceiling and resumes in the next minute", () => {
    let state = parsePlayState(null);
    for (let i = 0; i < PLAYS_PER_MINUTE_CAP; i++) state = nextPlayState(state, now + i) ?? state;
    expect(state.count).toBe(PLAYS_PER_MINUTE_CAP);
    expect(nextPlayState(state, now + 500)).toBeNull();
    expect(nextPlayState(state, now + 61_000)?.count).toBe(PLAYS_PER_MINUTE_CAP + 1);
  });
});
