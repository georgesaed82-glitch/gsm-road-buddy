import { resolveInstagramUrl } from "./instagram";
import { resolveTiktokUrl } from "./tiktok";
import {
  DIRECT_SYNC_KEYS,
  parseDirectState,
  readInstagramApiFollowers,
  readTikTokFollowers,
  type DirectFetcher,
  type DirectOutcome,
  type DirectSource,
  type DirectSyncStore,
} from "./social-followers";

const MAX_REPLY_BYTES = 100_000;
const TIKTOK_INFO_URL = "https://connector-gateway.lovable.dev/tiktok/user/info/?fields=open_id,username,follower_count";
const INSTAGRAM_ME_URL = "https://graph.instagram.com/me?fields=username,followers_count";

async function readOnlyGet(
  name: string,
  url: string,
  headers: Record<string, string>,
  read: (payload: unknown) => DirectOutcome,
  fetchImpl: typeof fetch,
): Promise<DirectOutcome> {
  let response: Response;
  try {
    response = await fetchImpl(url, { method: "GET", redirect: "manual", headers: { Accept: "application/json", ...headers }, signal: AbortSignal.timeout(8000) });
  } catch {
    return { ok: false, error: "unreachable" };
  }
  let text = "";
  try { text = await response.text(); } catch { /* handled below */ }
  if (response.status !== 200) {
    // Provider detail stays in the server log; visitors only ever get a number or nothing.
    console.error(`${name} follower check failed [${response.status}]: ${text.slice(0, 300)}`);
    return { ok: false, error: response.status === 401 || response.status === 403 ? "unauthorised" : "unreachable" };
  }
  if (text.length > MAX_REPLY_BYTES) return { ok: false, error: "invalid_response" };
  try {
    return read(JSON.parse(text));
  } catch {
    return { ok: false, error: "invalid_response" };
  }
}

/** Official TikTok user info through the linked read-only connection; null until that connection exists. */
export function createTikTokFetcher(env: Record<string, string | undefined> = process.env, fetchImpl: typeof fetch = fetch): DirectFetcher | null {
  const lovableKey = env["LOVABLE_API_KEY"];
  const connectionKey = env["TIKTOK_API_KEY"];
  if (!lovableKey || !connectionKey) return null;
  return () => readOnlyGet("TikTok", TIKTOK_INFO_URL, { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": connectionKey }, readTikTokFollowers, fetchImpl);
}

/** Optional official Instagram professional-account read; null unless a server-only token is present. */
export function createInstagramApiFetcher(env: Record<string, string | undefined> = process.env, fetchImpl: typeof fetch = fetch): DirectFetcher | null {
  const token = env["INSTAGRAM_ACCESS_TOKEN"];
  if (!token) return null;
  return () => readOnlyGet("Instagram", INSTAGRAM_ME_URL, { Authorization: `Bearer ${token}` }, readInstagramApiFollowers, fetchImpl);
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export function directSyncStore(source: DirectSource): DirectSyncStore {
  const key = DIRECT_SYNC_KEYS[source];
  return {
    async read() {
      const db = await admin();
      const { data, error } = await db.from("site_settings").select("value").eq("key", key).maybeSingle();
      if (error) throw new Error(error.message);
      return parseDirectState(data?.value);
    },
    async claim(previous, next) {
      const db = await admin();
      if (!previous) {
        const { error } = await db.from("site_settings").insert({ key, value: { ...next } });
        if (error?.code === "23505") return false;
        if (error) throw new Error(error.message);
        return true;
      }
      const base = db.from("site_settings").update({ value: { ...next } }).eq("key", key);
      const guarded = previous.last_attempt_at
        ? base.eq("value->>last_attempt_at", previous.last_attempt_at)
        : base.is("value->>last_attempt_at", null);
      const { data, error } = await guarded.select("key");
      if (error) throw new Error(error.message);
      return (data ?? []).length === 1;
    },
    async finish(next) {
      if (!next.last_attempt_at) return;
      const db = await admin();
      const { error } = await db.from("site_settings").update({ value: { ...next } }).eq("key", key).eq("value->>last_attempt_at", next.last_attempt_at);
      if (error) throw new Error(error.message);
    },
  };
}

/** The Instagram and TikTok profiles the public site currently links to. */
export async function siteSocialProfileUrls(): Promise<{ instagram: string; tiktok: string }> {
  const db = await admin();
  const { data, error } = await db.from("site_settings").select("value").eq("key", "social").maybeSingle();
  if (error) throw new Error(error.message);
  const value = data?.value;
  const saved: Record<string, unknown> = typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  const text = (v: unknown) => (typeof v === "string" ? v : null);
  return { instagram: resolveInstagramUrl(text(saved["instagram"])), tiktok: resolveTiktokUrl(text(saved["tiktok"])) };
}
