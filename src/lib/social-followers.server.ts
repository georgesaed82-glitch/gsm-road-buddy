import type { Json } from "@/integrations/supabase/types";
import { GSM_VIDEOS, FEATURED_GSM_VIDEO_ID } from "./gsm-videos";
import { resolveInstagramUrl } from "./instagram";
import {
  TIKTOK_VIDEO_SYNC_KEY,
  parseTikTokVideoState,
  readTikTokAccount,
  readTikTokVideoViews,
  type TikTokVideoOutcome,
  type TikTokVideoSyncStore,
} from "./tiktok-stats";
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

const TIKTOK_ACCOUNT_URL = "https://connector-gateway.lovable.dev/tiktok/user/info/?fields=open_id,username,likes_count";
const TIKTOK_VIDEO_QUERY_URL = "https://connector-gateway.lovable.dev/tiktok/video/query/?fields=id,view_count";

type Failure = { ok: false; error: "unreachable" | "unauthorised" | "invalid_response" };

/** A fixed-address read. `query` sends TikTok's read-only lookup body; nothing is ever written at the provider. */
async function readOnlyGet<T>(
  name: string,
  url: string,
  headers: Record<string, string>,
  read: (payload: unknown) => T,
  fetchImpl: typeof fetch,
  query?: unknown,
): Promise<T | Failure> {
  let response: Response;
  try {
    response = await fetchImpl(url, query === undefined
      ? { method: "GET", redirect: "manual", headers: { Accept: "application/json", ...headers }, signal: AbortSignal.timeout(8000) }
      : { method: "POST", redirect: "manual", headers: { Accept: "application/json", "Content-Type": "application/json", ...headers }, body: JSON.stringify(query), signal: AbortSignal.timeout(8000) });
  } catch {
    return { ok: false, error: "unreachable" };
  }
  if (response.status !== 200) {
    // Never log provider response bodies, which may contain private account or credential detail.
    console.error(`${name} follower check failed [${response.status}]`);
    return { ok: false, error: response.status === 401 || response.status === 403 ? "unauthorised" : "unreachable" };
  }
  let text = "";
  try { text = await response.text(); } catch { /* handled below */ }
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

/**
 * Official per-post view counts for GSM's own listed posts (video.list scope) plus the account's likes.
 * Null until the TikTok connection exists. The account is verified before any post figure is read.
 */
export function createTikTokVideoFetcher(env: Record<string, string | undefined> = process.env, fetchImpl: typeof fetch = fetch): (() => Promise<TikTokVideoOutcome>) | null {
  const lovableKey = env["LOVABLE_API_KEY"];
  const connectionKey = env["TIKTOK_API_KEY"];
  if (!lovableKey || !connectionKey) return null;
  const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": connectionKey };
  const ids = [FEATURED_GSM_VIDEO_ID, ...GSM_VIDEOS.map((v) => v.id)];
  return async () => {
    const account = await readOnlyGet("TikTok account", TIKTOK_ACCOUNT_URL, headers, readTikTokAccount, fetchImpl);
    if (!account.ok) return account;
    const views = await readOnlyGet("TikTok video", TIKTOK_VIDEO_QUERY_URL, headers, (p) => {
      const found = readTikTokVideoViews(p, ids);
      return found ? { ok: true as const, views: found } : { ok: false as const, error: "invalid_response" as const };
    }, fetchImpl, { filters: { video_ids: ids } });
    // Without the video permission the likes still stand and no post gets a figure.
    return { ok: true, likes: account.likes, views: views.ok ? views.views : {} };
  };
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** A private site_settings row holding one cached provider check, claimed optimistically so visits never double up. */
function privateRowStore<T extends { last_attempt_at: string | null }>(key: string, parse: (value: unknown) => T | null) {
  return {
    async read() {
      const db = await admin();
      const { data, error } = await db.from("site_settings").select("value").eq("key", key).maybeSingle();
      if (error) throw new Error(error.message);
      return parse(data?.value);
    },
    async claim(previous: T | null, next: T) {
      const db = await admin();
      const value = { ...next } as unknown as NonNullable<Json>;
      if (!previous) {
        const { error } = await db.from("site_settings").insert({ key, value });
        if (error?.code === "23505") return false;
        if (error) throw new Error(error.message);
        return true;
      }
      const base = db.from("site_settings").update({ value }).eq("key", key);
      const guarded = previous.last_attempt_at
        ? base.eq("value->>last_attempt_at", previous.last_attempt_at)
        : base.is("value->>last_attempt_at", null);
      const { data, error } = await guarded.select("key");
      if (error) throw new Error(error.message);
      return (data ?? []).length === 1;
    },
    async finish(next: T) {
      if (!next.last_attempt_at) return;
      const db = await admin();
      const { error } = await db.from("site_settings").update({ value: { ...next } as unknown as NonNullable<Json> }).eq("key", key).eq("value->>last_attempt_at", next.last_attempt_at);
      if (error) throw new Error(error.message);
    },
  };
}

export function directSyncStore(source: DirectSource): DirectSyncStore {
  return privateRowStore(DIRECT_SYNC_KEYS[source], parseDirectState);
}

export function tiktokVideoSyncStore(): TikTokVideoSyncStore {
  return privateRowStore(TIKTOK_VIDEO_SYNC_KEY, parseTikTokVideoState);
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
