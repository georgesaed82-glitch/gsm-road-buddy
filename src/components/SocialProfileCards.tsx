import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers, useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import { INSTAGRAM_PROFILE_URL, resolveInstagramUrl } from "@/lib/instagram";
import { instagramUsername } from "@/lib/instagram-followers";
import { INSTAGRAM_LIKES_UNAVAILABLE, followersStat, profileViewsStat, type SocialCardStat, type SocialPlatform } from "@/lib/social-cards";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import { TIKTOK_SUBSCRIBE_URL, tiktokStats } from "@/lib/tiktok-stats";

type CardStat = Pick<SocialCardStat, "label" | "value" | "note"> & { key: string; source: string };
type Card = { platform: SocialPlatform; name: string; handle: string; url: string; icon: ReactNode; stats: CardStat[]; tone: string; cell: string; value: string };

/**
 * Home, directly under the header: two large follow cards, Instagram first and a black TikTok card underneath,
 * each with a two-cell stats panel. TikTok: Followers and Likes. Instagram: Followers and, as Instagram has no
 * likes total, a verified Profile views snapshot or "Not available". Subscribe sits below the TikTok card.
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

  const cards: Card[] = [
    {
      platform: "instagram", name: "Instagram", handle: instagramHandle ?? "gsm_driving_school_", url: instagramUrl,
      icon: <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-border"><InstagramBrandIcon className="h-9 w-9" /></span>,
      stats: instagramFollowers ? [instagramFollowers, profileViewsStat("instagram", { siteHandle: instagramHandle, saved, today }) ?? INSTAGRAM_LIKES_UNAVAILABLE] : [],
      tone: "border-accent bg-background text-foreground hover:bg-card",
      cell: "border-border bg-card",
      value: "text-primary",
    },
    {
      platform: "tiktok", name: "TikTok", handle: tiktokHandle ?? "gsm.drivingschool", url: tiktokUrl,
      icon: <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/25"><TikTokIcon className="h-8 w-8" /></span>,
      stats: tiktokStats({ siteHandle: tiktokHandle, followers: counts?.tiktok, likes: videoStats?.likes, now }),
      tone: "border-tiktok bg-tiktok text-tiktok-foreground hover:border-accent",
      cell: "border-white/20 bg-white/10",
      value: "text-tiktok-foreground",
    },
  ];

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-labelledby="gsm-social-heading" data-testid="gsm-social-cards">
      <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 sm:py-8">
        <h2 id="gsm-social-heading" className="sr-only">Follow GSM Driving School</h2>
        <ul className="mx-auto grid max-w-[420px] gap-4">
          {cards.map((card) => (
            <li key={card.platform}>
              <a href={card.url} target="_blank" rel="noopener noreferrer" data-testid={`social-card-${card.platform}`}
                className={`group flex min-h-[min(74vw,300px)] flex-col justify-between gap-4 rounded-3xl border-2 p-4 shadow-lg outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-accent sm:p-5 ${card.tone}`}>
                <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  {card.icon}
                  <span className="min-w-0">
                    <span className="block font-display text-[1.45rem] font-bold leading-[1.1] min-[380px]:text-[1.7rem]">Follow us on {card.name}</span>
                    <span className="mt-0.5 block truncate text-sm opacity-75">@{card.handle}</span>
                  </span>
                </span>
                {card.stats.length > 0 && (
                  <span className="grid grid-cols-2 gap-2" data-testid={`social-stats-${card.platform}`}>
                    {card.stats.map((stat) => (
                      <span key={stat.key} className={`flex min-w-0 flex-col justify-center rounded-2xl border px-2 py-3 text-center ${card.cell}`} data-stat={stat.key} data-source={stat.source}>
                        <span className={`block font-display font-bold leading-tight ${stat.source === "unavailable" ? "text-base" : "text-2xl"} ${card.value}`}>{stat.value}</span>
                        <span className="mt-0.5 block text-xs font-semibold">{card.name} {stat.label.toLowerCase()}</span>
                        <span className="block min-h-[1.1em] text-[11px] leading-snug opacity-70">{stat.source === "checked" && !now ? "" : stat.note}</span>
                      </span>
                    ))}
                  </span>
                )}
                <span className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-accent px-3 text-sm font-bold text-accent-foreground">
                  Open {card.name} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only"> profile in a new tab</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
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
