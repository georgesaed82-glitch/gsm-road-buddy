import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";
import { TikTokIcon } from "@/components/TikTokIcon";
import { TotalFollowersCounter } from "@/components/TotalFollowersCounter";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers, useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import { INSTAGRAM_PROFILE_URL, resolveInstagramUrl } from "@/lib/instagram";
import { instagramUsername } from "@/lib/instagram-followers";
import { INSTAGRAM_REELS_INTERACTIONS, followersStat, totalFollowers, type SocialCardStat, type SocialPlatform } from "@/lib/social-cards";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import { TIKTOK_SUBSCRIBE_URL, tiktokStats } from "@/lib/tiktok-stats";

type CardStat = Pick<SocialCardStat, "label" | "value" | "note"> & { key: string; source: string };
type Card = { platform: SocialPlatform; name: string; handle: string; url: string; icon: ReactNode; stats: CardStat[]; tone: string };

/**
 * Shared Home and Videos social section: two compact follow cards in each platform's own colours
 * (Instagram gradient first, black TikTok second), each with two stat cells, then the "Total followers"
 * counter and the Subscribe link. TikTok: Followers and Likes. Instagram: Followers and the owner-provided
 * Reels interactions snapshot, never mislabelled as likes.
 */
export function SocialProfileCards({ children }: { children?: ReactNode }) {
  const [now, setNow] = useState(0);
  const { social } = useSiteSettings();
  const counts = useSocialFollowers();
  const videoStats = useTikTokVideoStats();
  useEffect(() => { setNow(Date.now()); }, [counts, videoStats]);
  const instagramUrl = safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL);
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const instagramHandle = instagramUsername(instagramUrl);
  const tiktokHandle = tiktokUsername(tiktokUrl);
  const instagramFollowers = followersStat("instagram", { siteHandle: instagramHandle, checked: counts?.instagram, manual: social.instagram_followers, manualAt: social.instagram_followers_updated_at, now });
  const tiktokFollowers = followersStat("tiktok", { siteHandle: tiktokHandle, checked: counts?.tiktok, now });
  const tiktokLikes = tiktokStats({ siteHandle: tiktokHandle, followers: counts?.tiktok, likes: videoStats?.likes, now }).find((stat) => stat.key === "likes");
  const total = totalFollowers(instagramFollowers, tiktokFollowers);

  const cards: Card[] = [
    {
      platform: "instagram", name: "Instagram", handle: instagramHandle ?? "gsm_driving_school_", url: instagramUrl,
      icon: <Instagram className="h-9 w-9" strokeWidth={2} aria-hidden="true" />,
      stats: instagramFollowers ? [instagramFollowers, INSTAGRAM_REELS_INTERACTIONS] : [],
      tone: "gsm-instagram-follow",
    },
    {
      platform: "tiktok", name: "TikTok", handle: tiktokHandle ?? "gsm.drivingschool", url: tiktokUrl,
      icon: <TikTokIcon className="h-8 w-8" />,
      stats: tiktokFollowers && tiktokLikes ? [tiktokFollowers, tiktokLikes] : [],
      tone: "gsm-tiktok-follow",
    },
  ];

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-labelledby="gsm-social-heading" data-testid="gsm-social-cards">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <h2 id="gsm-social-heading" className="text-center font-display text-2xl font-bold leading-tight">Follow <span className="text-accent">GSM</span></h2>
        <ul className="mx-auto mt-4 grid w-full max-w-[540px] gap-5">
          {cards.map((card) => (
            <li key={card.platform}>
              <a href={card.url} target="_blank" rel="noopener noreferrer" data-testid={`social-card-${card.platform}`}
                className={`gsm-social-raised group block rounded-2xl p-4 sm:p-5 ${card.tone}`}>
                <span className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className={`gsm-social-icon grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${card.platform === "instagram" ? "gsm-instagram-app-icon" : "gsm-social-icon-tiktok"}`}>{card.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-[19px] sm:text-xl font-bold leading-tight">Follow us on {card.name}</span>
                    <span className="block truncate text-[13px]">@{card.handle}</span>
                  </span>
                  <span className="gsm-social-arrow grid h-11 w-11 shrink-0 place-items-center rounded-full">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" /><span className="sr-only">Open {card.name} profile in a new tab</span>
                  </span>
                </span>
                {card.stats.length > 0 && (
                  <span className="mt-4 grid grid-cols-2 gap-2.5" data-testid={`social-stats-${card.platform}`}>
                    {card.stats.map((stat) => (
                      <span key={stat.key} className="gsm-social-stat flex min-w-0 flex-col justify-center rounded-xl px-2.5 py-2.5 text-center" data-stat={stat.key} data-source={stat.source}>
                        <span className={`block font-display font-bold leading-tight ${stat.source === "unavailable" ? "text-sm" : "text-xl"}`}>{stat.value}</span>
                        <span className="block text-[11px] font-semibold leading-tight">{stat.label}</span>
                        <span className="block min-h-[1.1em] text-[11px] leading-snug">{stat.source === "checked" && !now ? "" : stat.note}</span>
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
