/**
 * "Website plays": how many times a free preview was really watched on this site.
 * Pure rules only. A play is three seconds of visible playback, once per preview per browser session.
 * Never mixed with TikTok views.
 */
import { GSM_PREVIEW_IDS, type GsmPreviewId } from "./gsm-previews";

/** One private site_settings row per preview; none of them is in the public-read key list. */
export const websitePlayKey = (id: GsmPreviewId) => `website_plays_${id}`;
export const PLAY_THRESHOLD_SECONDS = 3;
/** How often an open, visible page asks the site for the shared totals. */
export const PLAYS_POLL_MS = 30_000;
/** Ceiling on counted plays per preview per minute, across all visitors, to blunt automated inflation. */
export const PLAYS_PER_MINUTE_CAP = 120;
const WINDOW_MS = 60_000;
const SESSION_KEY = "gsm-website-plays";

export type PlayState = { count: number; window_start: string | null; window_count: number };
export type WebsitePlays = Record<GsmPreviewId, number>;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const whole = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : 0);

export function parsePlayState(value: unknown): PlayState {
  if (!isRecord(value)) return { count: 0, window_start: null, window_count: 0 };
  const start = value["window_start"];
  return {
    count: whole(value["count"]),
    window_start: typeof start === "string" && !Number.isNaN(Date.parse(start)) ? start : null,
    window_count: whole(value["window_count"]),
  };
}

/** The state after one more play, or null when this minute's ceiling is reached. */
export function nextPlayState(state: PlayState, now: number): PlayState | null {
  const sameWindow = state.window_start !== null && now - Date.parse(state.window_start) < WINDOW_MS && now >= Date.parse(state.window_start);
  if (!sameWindow) return { count: state.count + 1, window_start: new Date(now).toISOString(), window_count: 1 };
  if (state.window_count >= PLAYS_PER_MINUTE_CAP) return null;
  return { count: state.count + 1, window_start: state.window_start, window_count: state.window_count + 1 };
}

export type PlayStore = {
  read(id: GsmPreviewId): Promise<PlayState | null>;
  /** Compare-and-swap: false when another visitor's play was written first. */
  write(id: GsmPreviewId, previous: PlayState | null, next: PlayState): Promise<boolean>;
};

/** Adds exactly one play. Returns the new total, or null when nothing was counted. */
export async function recordPlay(store: PlayStore, id: GsmPreviewId, now: number): Promise<number | null> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const previous = await store.read(id);
    const next = nextPlayState(previous ?? parsePlayState(null), now);
    if (!next) return null;
    if (await store.write(id, previous, next)) return next.count;
  }
  return null;
}

export function emptyPlays(): WebsitePlays {
  return Object.fromEntries(GSM_PREVIEW_IDS.map((id) => [id, 0])) as WebsitePlays;
}

/**
 * Browser-side meter. Feed it the playing clip's position on every time update; it answers true
 * exactly once per preview, after three seconds of real forward playback while visible.
 * Seeks, loops, page loads and clicks add nothing.
 */
export function createPlayMeter(alreadyCounted: Iterable<string> = []) {
  const counted = new Set<string>(alreadyCounted);
  const watched = new Map<string, number>();
  const last = new Map<string, number>();
  return {
    counted: () => [...counted],
    add(id: string, position: number, eligible: boolean): boolean {
      if (counted.has(id)) return false;
      const before = last.get(id);
      if (!eligible) { last.delete(id); return false; }
      last.set(id, position);
      if (before === undefined) return false;
      const delta = position - before;
      // Ordinary playback reports small forward steps; anything else is a seek or a restart.
      if (delta <= 0 || delta > 1) return false;
      const total = (watched.get(id) ?? 0) + delta;
      watched.set(id, total);
      if (total < PLAY_THRESHOLD_SECONDS) return false;
      counted.add(id);
      return true;
    },
  };
}

export function readSessionPlays(storage: Pick<Storage, "getItem"> | null): string[] {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(SESSION_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch { return []; }
}

export function writeSessionPlays(storage: Pick<Storage, "setItem"> | null, ids: string[]) {
  try { storage?.setItem(SESSION_KEY, JSON.stringify(ids)); } catch { /* private mode: the play is still counted once per page */ }
}
