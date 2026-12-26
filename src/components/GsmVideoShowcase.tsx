import { useEffect, useState } from "react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { GsmVideoGrid } from "@/components/GsmVideoGrid";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers, useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import gsmBadge from "@/assets/gsm-purple-badge.png.asset.json";
import { GSM_VIDEOS } from "@/lib/gsm-videos";
import { INSTAGRAM_PROFILE_URL, resolveInstagramUrl } from "@/lib/instagram";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import { TIKTOK_SUBSCRIBE_URL, rankByViews, tiktokStats } from "@/lib/tiktok-stats";

type Props = { headingLevel?: "h1" | "h2" };
const linkStyle = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold outline-hidden focus-visible:ring-3 focus-visible:ring-accent";

/** The Videos page: the strict top six TikTok originals as 9:16 tiles, two across and three down, then the Instagram and TikTok links. */
export function GsmVideoShowcase({ headingLevel = "h1" }: Props) {
  const [now, setNow] = useState(0);
  const { social } = useSiteSettings();
  const counts = useSocialFollowers();
  const videoStats = useTikTokVideoStats();
  useEffect(() => { setNow(Date.now()); }, [counts, videoStats]);
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const instagramUrl = safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL);
  const handle = tiktokUsername(tiktokUrl);
  const stats = tiktokStats({ siteHandle: handle, followers: counts?.tiktok, likes: videoStats?.likes, now });
  const Heading = headingLevel;

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-label="GSM driving videos" data-testid="gsm-video-showcase">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto flex max-w-[440px] items-center gap-3">
          <img src={gsmBadge.url} width={512} height={512} loading="lazy" alt="GSM Driving School badge" className="h-10 w-10 shrink-0 rounded-full object-contain ring-1 ring-accent" />
          <div className="min-w-0">
            <Heading className="font-display text-2xl font-bold leading-tight sm:text-3xl">GSM <span className="text-accent">driving videos</span></Heading>
            <p className="flex items-center gap-1.5 text-xs text-primary-foreground/75" data-testid="showcase-handle"><TikTokIcon className="h-3.5 w-3.5" /> @{handle}</p>
          </div>
        </div>
        {stats.length > 0 && (
          <dl className="mx-auto mt-4 grid max-w-[440px] grid-cols-2 divide-x divide-primary-foreground/15 rounded-xl border border-primary-foreground/15 bg-primary-foreground/5" data-testid="tiktok-stats">
            {stats.map((stat) => (
              <div key={stat.key} className="min-w-0 px-2 py-2 text-center" data-stat={stat.key} data-source={stat.source}>
                <dd className="font-display text-xl font-bold leading-tight text-accent">{stat.value}</dd>
                <dt className="text-xs font-semibold">{stat.label}</dt>
                <dd className="text-[11px] text-primary-foreground/60">{stat.source === "checked" && !now ? "" : stat.note}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-5">
          <GsmVideoGrid videos={rankByViews(GSM_VIDEOS, videoStats?.views)} views={videoStats?.views ?? null} />
        </div>
        <div className="mx-auto mt-4 grid max-w-[440px] grid-cols-2 gap-2">
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-testid="instagram-follow" className={`${linkStyle} bg-primary-foreground text-primary`}><InstagramBrandIcon className="h-4 w-4 shrink-0" /> Instagram</a>
          <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-testid="tiktok-follow" className={`${linkStyle} bg-tiktok text-tiktok-foreground`}><TikTokIcon className="h-4 w-4 shrink-0" /> TikTok</a>
          <a href={TIKTOK_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" data-testid="tiktok-subscribe" className={`${linkStyle} col-span-2 text-accent underline underline-offset-4`}>Subscribe on TikTok</a>
        </div>
      </div>
    </section>
  );
}
