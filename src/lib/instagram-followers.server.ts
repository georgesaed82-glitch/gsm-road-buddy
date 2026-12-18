import { resolveInstagramUrl } from "./instagram";
import {
  FOLLOWER_SYNC_KEY,
  beholdFeedUrl,
  parseSyncState,
  readBeholdFollowers,
  type FollowerFetcher,
  type FollowerSyncState,
  type FollowerSyncStore,
} from "./instagram-followers";

const MAX_FEED_BYTES = 3_000_000;

/** Read-only GET to the fixed Behold host; redirects are refused and the reply never leaves the server. */
export function createBeholdFetcher(fetchImpl: typeof fetch = fetch): FollowerFetcher {
  return async (feedId) => {
    let response: Response;
    try {
      response = await fetchImpl(beholdFeedUrl(feedId), {
        method: "GET",
        redirect: "manual",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return { ok: false, error: "unreachable" };
    }
    if (response.status === 404) return { ok: false, error: "not_found" };
    if (response.status !== 200) return { ok: false, error: "unreachable" };
    try {
      const text = await response.text();
      if (text.length > MAX_FEED_BYTES) return { ok: false, error: "invalid_response" };
      return readBeholdFollowers(JSON.parse(text));
    } catch {
      return { ok: false, error: "invalid_response" };
    }
  };
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const followerSyncStore: FollowerSyncStore = {
  async read() {
    const db = await admin();
    const { data, error } = await db.from("site_settings").select("value").eq("key", FOLLOWER_SYNC_KEY).maybeSingle();
    if (error) throw new Error(error.message);
    return parseSyncState(data?.value);
  },
  async claim(previous, next) {
    const db = await admin();
    const base = db.from("site_settings").update({ value: { ...next } }).eq("key", FOLLOWER_SYNC_KEY).eq("value->>feed_id", previous.feed_id);
    const guarded = previous.last_attempt_at
      ? base.eq("value->>last_attempt_at", previous.last_attempt_at)
      : base.is("value->>last_attempt_at", null);
    const { data, error } = await guarded.select("key");
    if (error) throw new Error(error.message);
    return (data ?? []).length === 1;
  },
  async finish(next) {
    const db = await admin();
    const { error } = await db.from("site_settings").update({ value: { ...next } }).eq("key", FOLLOWER_SYNC_KEY).eq("value->>feed_id", next.feed_id);
    if (error) throw new Error(error.message);
  },
};

export async function saveFollowerSyncState(state: FollowerSyncState): Promise<void> {
  const db = await admin();
  const { error } = await db.from("site_settings").upsert({ key: FOLLOWER_SYNC_KEY, value: { ...state } }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}

export async function removeFollowerSyncState(): Promise<void> {
  const db = await admin();
  const { error } = await db.from("site_settings").delete().eq("key", FOLLOWER_SYNC_KEY);
  if (error) throw new Error(error.message);
}

/** The Instagram profile the public site currently links to. */
export async function siteInstagramProfileUrl(): Promise<string> {
  const db = await admin();
  const { data, error } = await db.from("site_settings").select("value").eq("key", "social").maybeSingle();
  if (error) throw new Error(error.message);
  const value = data?.value;
  const saved = typeof value === "object" && value !== null && !Array.isArray(value) ? value["instagram"] : undefined;
  return resolveInstagramUrl(typeof saved === "string" ? saved : null);
}
