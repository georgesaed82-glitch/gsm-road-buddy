import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { GsmPreviewId } from "@/lib/gsm-previews";
import { PLAYS_POLL_MS, type WebsitePlays } from "@/lib/website-plays";
import { getWebsitePlays, recordWebsitePlay } from "@/lib/website-plays.functions";

const KEY = ["website-plays"];

/** Shared totals from the site's own server, re-asked only while the player is on screen. */
export function useWebsitePlays(visible: boolean) {
  const fetchPlays = useServerFn(getWebsitePlays);
  const record = useServerFn(recordWebsitePlay);
  const client = useQueryClient();
  const plays = useQuery({
    queryKey: KEY,
    queryFn: () => fetchPlays(),
    enabled: visible,
    staleTime: PLAYS_POLL_MS,
    refetchInterval: visible ? PLAYS_POLL_MS : false,
    refetchIntervalInBackground: false,
    retry: false,
  }).data ?? null;

  const count = useCallback((id: GsmPreviewId) => {
    record({ data: { id } })
      .then((result) => {
        if (result.count === null) return;
        const total = result.count;
        client.setQueryData<WebsitePlays | null>(KEY, (old) => (old ? { ...old, [id]: Math.max(old[id], total) } : old));
      })
      .catch(() => { /* an uncounted play never interrupts the video */ });
  }, [client, record]);

  return { plays, count };
}
