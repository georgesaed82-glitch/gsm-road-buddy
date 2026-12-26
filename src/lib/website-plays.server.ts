import type { Json } from "@/integrations/supabase/types";
import { GSM_PREVIEW_IDS, type GsmPreviewId } from "./gsm-previews";
import { emptyPlays, parsePlayState, websitePlayKey, type PlayState, type PlayStore, type WebsitePlays } from "./website-plays";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Private rows, written only here with the server's own credentials. Stores a number per clip and nothing about visitors. */
export const websitePlayStore: PlayStore = {
  async read(id) {
    const db = await admin();
    const { data, error } = await db.from("site_settings").select("value").eq("key", websitePlayKey(id)).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? parsePlayState(data.value) : null;
  },
  async write(id: GsmPreviewId, previous: PlayState | null, next: PlayState) {
    const db = await admin();
    const value = { ...next } as NonNullable<Json>;
    if (!previous) {
      const { error } = await db.from("site_settings").insert({ key: websitePlayKey(id), value });
      if (error?.code === "23505") return false;
      if (error) throw new Error(error.message);
      return true;
    }
    // Only succeeds when the stored total is still the one this increment was computed from.
    const { data, error } = await db.from("site_settings").update({ value }).eq("key", websitePlayKey(id)).eq("value->>count", String(previous.count)).select("key");
    if (error) throw new Error(error.message);
    return (data ?? []).length === 1;
  },
};

export async function readWebsitePlays(): Promise<WebsitePlays> {
  const db = await admin();
  const { data, error } = await db.from("site_settings").select("key, value").in("key", GSM_PREVIEW_IDS.map(websitePlayKey));
  if (error) throw new Error(error.message);
  const plays = emptyPlays();
  for (const id of GSM_PREVIEW_IDS) {
    const row = (data ?? []).find((r) => r.key === websitePlayKey(id));
    if (row) plays[id] = parsePlayState(row.value).count;
  }
  return plays;
}
