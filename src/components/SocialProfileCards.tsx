import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers } from "@/hooks/useSocialFollowers";
import gsmBadge from "@/assets/gsm-purple-badge.png.asset.json";
import { INSTAGRAM_PROFILE_URL, resolveInstagramUrl } from "@/lib/instagram";
import { instagramUsername } from "@/lib/instagram-followers";
import { followersStat, profileViewsStat, type SocialCardStat, type SocialPlatform } from "@/lib/social-cards";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";

type Card = { platform: SocialPlatform; name: string; handle: string; url: string; icon: ReactNode; stats: SocialCardStat[] };

/**
 * Home's social section: two compact clickable profile cards, Instagram first, TikTok underneath.
 * No videos or previews here. Followers always; Profile views only from a verified owner-entered snapshot.
 */
export function SocialProfileCards({ children }: { children?: ReactNode }) {
  const [now, setNow] = useState(0);
  const { social } = useSiteSettings();
  const counts = useSocialFollowers();
  useEffect(() => { setNow(Date.now()); }, [counts]);
  const today = now ? new Date(now).toISOString().slice(0, 10) : null;
  const saved = social as unknown as Record<string, unknown>;
  const instagramUrl = safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL);
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const instagramHandle = instagramUsername(instagramUrl);
  const tiktokHandle = tiktokUsername(tiktokUrl);
  const present = (...stats: (SocialCardStat | null)[]) => stats.filter((s): s is SocialCardStat => s !== null);

  const cards: Card[] = [
    {
      platform: "instagram", name: "Instagram", handle: instagramHandle ?? "gsm_driving_school_", url: instagramUrl,
      icon: <span className="grid h-6 w-6 place-items-center rounded-full bg-white"><InstagramBrandIcon className="h-4 w-4" /></span>,
      stats: present(
        followersStat("instagram", { siteHandle: instagramHandle, checked: counts?.instagram, manual: social.instagram_followers, now }),
        profileViewsStat("instagram", { siteHandle: instagramHandle, saved, today }),
      ),
    },
    {
      platform: "tiktok", name: "TikTok", handle: tiktokHandle ?? "gsm.drivingschool", url: tiktokUrl,
      icon: <span className="grid h-6 w-6 place-items-center rounded-full bg-tiktok text-tiktok-foreground"><TikTokIcon className="h-3.5 w-3.5" /></span>,
      stats: present(
        followersStat("tiktok", { siteHandle: tiktokHandle, checked: counts?.tiktok, now }),
        profileViewsStat("tiktok", { siteHandle: tiktokHandle, saved, today }),
      ),
    },
  ];

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-labelledby="gsm-social-heading" data-testid="gsm-social-cards">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <h2 id="gsm-social-heading" className="text-center font-display text-2xl font-bold leading-tight sm:text-3xl">Follow <span className="text-accent">GSM</span></h2>
        <ul className="mx-auto mt-4 grid max-w-[460px] gap-3">
          {cards.map((card) => (
            <li key={card.platform}>
              <a href={card.url} target="_blank" rel="noopener noreferrer" data-testid={`social-card-${card.platform}`}
                className="group block rounded-2xl border border-accent/50 bg-primary-foreground/5 p-3 outline-hidden transition-colors hover:bg-primary-foreground/10 focus-visible:ring-3 focus-visible:ring-accent">
                <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <span className="relative shrink-0">
                    <img src={gsmBadge.url} width={512} height={512} loading="lazy" alt="" className="h-12 w-12 rounded-full object-contain ring-1 ring-accent" />
                    <span className="absolute -bottom-1 -right-1 rounded-full ring-2 ring-primary">{card.icon}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-accent">GSM on {card.name}</span>
                    <span className="block truncate text-base font-semibold leading-tight">@{card.handle}</span>
                  </span>
                </span>
                {card.stats.length > 0 && (
                  <span className={`mt-3 grid divide-x divide-primary-foreground/15 rounded-xl border border-primary-foreground/15 ${card.stats.length > 1 ? "grid-cols-2" : "grid-cols-1"}`} data-testid={`social-stats-${card.platform}`}>
                    {card.stats.map((stat) => (
                      <span key={stat.key} className="block min-w-0 px-2 py-1.5 text-center" data-stat={stat.key} data-source={stat.source}>
                        <span className="block font-display text-xl font-bold leading-tight text-accent">{stat.value}</span>
                        <span className="block text-xs font-semibold">{stat.label}</span>
                        <span className="block text-[11px] leading-snug text-primary-foreground/65">{stat.source === "checked" && !now ? "" : stat.note}</span>
                      </span>
                    ))}
                  </span>
                )}
                <span className="mt-3 flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-accent px-3 text-sm font-semibold text-accent-foreground">
                  Open {card.name} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only"> profile in a new tab</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}
