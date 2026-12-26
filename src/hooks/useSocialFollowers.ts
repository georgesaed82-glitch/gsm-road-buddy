import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSocialFollowerCounts, getTikTokVideoStats } from "@/lib/social-followers.functions";
import { CLIENT_REFETCH_MS } from "@/lib/social-followers";

/** Cached counts from the site's own server; re-asked every five minutes only while the tab is visible. */
export function useSocialFollowers() {
  const fetchCounts = useServerFn(getSocialFollowerCounts);
  return useQuery({
    queryKey: ["social-followers"],
    queryFn: () => fetchCounts(),
    staleTime: CLIENT_REFETCH_MS,
    refetchInterval: CLIENT_REFETCH_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  }).data;
}

/** Official TikTok post views and likes, cached on the site's server; null until the TikTok connection exists. */
export function useTikTokVideoStats() {
  const fetchStats = useServerFn(getTikTokVideoStats);
  return useQuery({
    queryKey: ["tiktok-video-stats"],
    queryFn: () => fetchStats(),
    staleTime: CLIENT_REFETCH_MS,
    refetchInterval: CLIENT_REFETCH_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  }).data ?? null;
}
