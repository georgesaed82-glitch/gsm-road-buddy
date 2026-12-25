import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSocialFollowerCounts } from "@/lib/social-followers.functions";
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
