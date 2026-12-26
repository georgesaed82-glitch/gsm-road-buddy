import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GSM_PREVIEW_IDS } from "./gsm-previews";
import { recordPlay, type WebsitePlays } from "./website-plays";
import { readWebsitePlays, websitePlayStore } from "./website-plays.server";

/** Public and read-only: one total per free preview. Null when the totals cannot be read. */
export const getWebsitePlays = createServerFn({ method: "GET" }).handler(async (): Promise<WebsitePlays | null> => {
  try {
    return await readWebsitePlays();
  } catch (error) {
    console.error("Website plays unavailable", error instanceof Error ? error.message : "unknown error");
    return null;
  }
});

/** Adds one play to one allow-listed preview. Takes nothing else and stores nothing about the visitor. */
export const recordWebsitePlay = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.enum(GSM_PREVIEW_IDS) }).parse(d))
  .handler(async ({ data }): Promise<{ count: number | null }> => {
    try {
      return { count: await recordPlay(websitePlayStore, data.id, Date.now()) };
    } catch (error) {
      console.error("Website play not counted", error instanceof Error ? error.message : "unknown error");
      return { count: null };
    }
  });
