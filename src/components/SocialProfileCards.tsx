import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { TikTokIcon } from "@/components/TikTokIcon";
import { TotalFollowersCounter } from "@/components/TotalFollowersCounter";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers, useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import { INSTAGRAM_PROFILE_URL, resolveInstagramUrl } from "@/lib/instagram";
import { instagramUsername } from "@/lib/instagram-followers";
import { INSTAGRAM_LIKES_UNAVAILABLE, followersStat, profileViewsStat, totalFollowers, type SocialCardStat, type SocialPlatform } from "@/lib/social-cards";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import { TIKTOK_SUBSCRIBE_URL, tiktokStats } from "@/lib/tiktok-stats";

type CardStat = Pick<SocialCardStat, "label" | "value" | "note"> & { key: string; source: string };
type Card = { platform: SocialPlatform; name: string; handle: string; url: string; icon: ReactNode; stats: CardStat[]; tone: string };

/**
 * Home's social section, near the bottom of the page: two compact follow cards in each platform's own colours
 * (Instagram gradient first, black TikTok second), each with two stat cells, then the "Total followers"
 * counter and the Subscribe link. TikTok: Followers and Likes. Instagram: Followers and, as Instagram has no
 * likes total, a verified Profile views snapshot or "Not available".
 */
export function SocialProfileCards({ children }: { children?: ReactNode }) {
  const [now, setNow] = useState(0);
  const { social } = useSiteSettings();
  const counts = useSocialFollowers();
  const videoStats = useTikTokVideoStats();
  useEffect(() => { setNow(Date.now()); }, [counts, videoStats]);
  const today = now ? new Date(now).toISOString().slice(0, 10) : null;
  const saved = social as unknown as Record<string, unknown>;
  const instagramUrl = safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL);
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const instagramHandle = instagramUsername(instagramUrl);
  const tiktokHandle = tiktokUsername(tiktokUrl);
  const instagramFollowers = followersStat("instagram", { siteHandle: instagramHandle, checked: counts?.instagram, manual: social.instagram_followers, now });
  const tiktokFollowers = followersStat("tiktok", { siteHandle: tiktokHandle, checked: counts?.tiktok, now });
  const tiktokLikes = tiktokStats({ siteHandle: tiktokHandle, followers: counts?.tiktok, likes: videoStats?.likes, now }).find((stat) => stat.key === "likes");
  const total = totalFollowers(instagramFollowers, tiktokFollowers);

  const cards: Card[] = [
    {
      platform: "instagram", name: "Instagram", handle: instagramHandle ?? "gsm_driving_school_", url: instagramUrl,
      icon: <Instagram className="h-7 w-7" strokeWidth={2} aria-hidden="true" />,
      stats: instagramFollowers ? [instagramFollowers, profileViewsStat("instagram", { siteHandle: instagramHandle, saved, today }) ?? INSTAGRAM_LIKES_UNAVAILABLE] : [],
      tone: "gsm-instagram-follow",
    },
    {
      platform: "tiktok", name: "TikTok", handle: tiktokHandle ?? "gsm.drivingschool", url: tiktokUrl,
      icon: <TikTokIcon className="h-6 w-6" />,
      stats: tiktokFollowers && tiktokLikes ? [tiktokFollowers, tiktokLikes] : [],
      tone: "bg-tiktok text-tiktok-foreground ring-1 ring-white/15 hover:ring-white/40",
    },
  ];

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-labelledby="gsm-social-heading" data-testid="gsm-social-cards">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <h2 id="gsm-social-heading" className="text-center font-display text-2xl font-bold leading-tight">Follow <span className="text-accent">GSM</span></h2>
        <ul className="mx-auto mt-3 grid max-w-[420px] gap-3">
          {cards.map((card) => (
            <li key={card.platform}>
              <a href={card.url} target="_blank" rel="noopener noreferrer" data-testid={`social-card-${card.platform}`}
                className={`group block rounded-2xl p-3 shadow-md outline-hidden transition focus-visible:ring-3 focus-visible:ring-accent ${card.tone}`}>
                <span className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30">{card.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-bold leading-tight">Follow us on {card.name}</span>
                    <span className="block truncate text-xs opacity-90">@{card.handle}</span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 ring-1 ring-white/30">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Open {card.name} profile in a new tab</span>
                  </span>
                </span>
                {card.stats.length > 0 && (
                  <span className="mt-2.5 grid grid-cols-2 gap-2" data-testid={`social-stats-${card.platform}`}>
                    {card.stats.map((stat) => (
                      <span key={stat.key} className="flex min-w-0 flex-col justify-center rounded-xl bg-black/20 px-2 py-1.5 text-center ring-1 ring-white/20" data-stat={stat.key} data-source={stat.source}>
                        <span className={`block font-display font-bold leading-tight ${stat.source === "unavailable" ? "text-sm" : "text-xl"}`}>{stat.value}</span>
                        <span className="block text-[11px] font-semibold leading-tight">{stat.label}</span>
                        <span className="block min-h-[1.1em] text-[10px] leading-snug opacity-85">{stat.source === "checked" && !now ? "" : stat.note}</span>
                      </span>
                    ))}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
        {total && <TotalFollowersCounter total={total} />}
        <p className="mt-1 text-center">
          <a href={TIKTOK_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" data-testid="tiktok-subscribe"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 px-3 text-sm font-semibold text-accent underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
            Subscribe on TikTok <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </p>
        {children}
      </div>
    </section>
  );
}
