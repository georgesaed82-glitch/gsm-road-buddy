import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, ExternalLink, Play, X } from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { GsmPreviewPlayer } from "@/components/GsmPreviewPlayer";
import { InstagramReelRow } from "@/components/InstagramReelRow";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSocialFollowers, useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import gsmBadge from "@/assets/gsm-purple-badge.png.asset.json";
import { GSM_PREVIEWS } from "@/lib/gsm-previews";
import { GSM_VIDEOS, getTikTokPlayerUrl, type GsmVideo } from "@/lib/gsm-videos";
import { INSTAGRAM_PROFILE_URL, resolveInstagramFollowers, resolveInstagramUrl } from "@/lib/instagram";
import { GSM_INSTAGRAM_REELS, usableInstagramReels } from "@/lib/instagram-reels";
import { freshnessLabel, tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import { TIKTOK_SUBSCRIBE_URL, formatExact, rankByViews, tiktokStats } from "@/lib/tiktok-stats";

type Platform = "tiktok" | "instagram";
type Props = {
  headingLevel?: "h1" | "h2";
  /** Kept for callers; both pages now show the same six TikTok originals. */
  variant?: "home" | "full";
  children?: ReactNode;
};

const eyebrow = "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70";
const cta = "inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-center text-sm font-bold leading-tight sm:min-h-12 sm:gap-2 sm:px-5 sm:py-3 sm:text-base outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-accent sm:w-auto";

/** GSM's real TikTok posts. TikTok's own player is requested only after the visitor chooses a post. */
function TikTokOriginals({ views, checkedAt, Sub }: { views: Record<string, number> | null; checkedAt: string | null; Sub: "h2" | "h3" }) {
  // Only the posts the website shows are ever ranked; the curated first post leads until real view figures exist.
  const ranked = rankByViews(GSM_VIDEOS, views);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const selected: GsmVideo | undefined = ranked.find((v) => v.id === chosenId) ?? ranked[0];
  if (!selected) return null;
  const viewsOf = (id: string) => views?.[id];

  return (
    <div className="mt-7 border-t border-primary-foreground/15 pt-6 sm:mt-12 sm:pt-10" data-testid="tiktok-originals">
      <p className={eyebrow}><TikTokIcon className="h-4 w-4 text-primary-foreground" /> On TikTok</p>
      <Sub className="mt-2 font-display text-xl font-black leading-tight tracking-tight sm:mt-3 sm:text-3xl">GSM’s <span className="text-accent">TikTok originals</span></Sub>
      <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-primary-foreground/75 sm:mt-2 sm:text-sm">
        Real posts from @gsm.drivingschool. TikTok’s own player loads only when you choose one.
      </p>
      {views && checkedAt && Object.keys(views).length > 0 && (
        <p className="mt-1 text-xs text-primary-foreground/65" data-testid="tiktok-views-source">Post views from GSM’s TikTok account, most viewed first · {freshnessLabel(checkedAt, Date.now())}</p>
      )}

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10">
        <article className="gsm-fit-player gsm-fit-embed min-w-0 scroll-mt-(--gsm-anchor-offset)" data-gsm-video={selected.id}>
          <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-black ring-2 ring-accent/70">
            {loaded ? (
              <iframe
                key={selected.id}
                src={getTikTokPlayerUrl(selected.id)}
                title={`${selected.title} — TikTok player`}
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button type="button" onClick={() => setLoaded(true)} aria-label={`Load TikTok’s player and play ${selected.title}, starting muted`} className="group absolute inset-0 block outline-hidden focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent">
                <img src={selected.coverUrl} alt={`${selected.title} — GSM TikTok cover`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
                <span className="absolute inset-x-2 bottom-2 flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-tiktok px-2 py-2 text-center text-[13px] font-bold leading-tight sm:inset-x-3 sm:bottom-3 sm:gap-2 sm:px-4 sm:text-sm text-tiktok-foreground shadow-lg">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" /> Play with TikTok’s player
                </span>
              </button>
            )}
          </div>
          <p className="mt-2 font-display text-base font-bold leading-snug sm:mt-3 sm:text-lg" data-testid="tiktok-selected-title">{selected.title}</p>
          {viewsOf(selected.id) !== undefined && <p className="mt-0.5 text-sm text-primary-foreground/75" data-testid="tiktok-post-views">{formatExact(viewsOf(selected.id) ?? 0)} TikTok views</p>}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 sm:mt-2">
            <a href={selected.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4"><ExternalLink className="h-4 w-4" /> Open on TikTok</a>
            {loaded && <button type="button" onClick={() => setLoaded(false)} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary-foreground/85 outline-hidden focus-visible:ring-3 focus-visible:ring-accent"><X className="h-4 w-4" /> Close player</button>}
          </div>
        </article>

        <ul className="gsm-reel-scroller -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 lg:grid lg:snap-none lg:grid-cols-3 lg:content-start lg:overflow-visible xl:grid-cols-4" aria-label="More GSM TikTok posts">
          {ranked.map((video) => {
            const isSelected = video.id === selected.id;
            const count = viewsOf(video.id);
            return (
              <li key={video.id} className="w-[27vw] max-w-[120px] shrink-0 snap-start sm:w-[150px] sm:max-w-none lg:w-auto">
                <button type="button" onClick={() => { setChosenId(video.id); setLoaded(true); }} aria-current={isSelected ? "true" : undefined} aria-label={`Load TikTok’s player: ${video.title}`} className="group block w-full text-left outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
                  <span className={`relative block aspect-[9/16] overflow-hidden rounded-xl bg-black ring-2 ${isSelected ? "ring-accent" : "ring-primary-foreground/15 group-hover:ring-accent/60"}`}>
                    <img src={video.coverUrl} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
                    <span className="absolute left-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-tiktok text-tiktok-foreground sm:left-2 sm:top-2 sm:h-7 sm:w-7"><TikTokIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" /></span>
                  </span>
                  <span className="mt-1.5 block text-xs font-semibold leading-snug text-primary-foreground sm:mt-2 sm:text-sm">{video.title}</span>
                  {count !== undefined && <span className="mt-0.5 block text-xs text-primary-foreground/65">{formatExact(count)} TikTok views</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/**
 * The public video section for Home and Videos: TikTok first, Instagram one tap away.
 * Free previews play on this site; TikTok originals and every third-party player wait for a choice.
 */
export function GsmVideoShowcase({ headingLevel = "h2", children }: Props) {
  const [platform, setPlatform] = useState<Platform>("tiktok");
  const [now, setNow] = useState(0);
  const { social } = useSiteSettings();
  const counts = useSocialFollowers();
  const videoStats = useTikTokVideoStats();
  const Heading = headingLevel;
  const Sub = headingLevel === "h1" ? "h2" : "h3";

  // Freshness wording depends on the visitor's clock, so it is filled in after the page loads.
  useEffect(() => { setNow(Date.now()); }, [counts, videoStats]);

  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const instagramUrl = safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL);
  const tiktokHandle = tiktokUsername(tiktokUrl);
  const instagramHandle = `@${new URL(instagramUrl).pathname.split("/").filter(Boolean)[0] ?? ""}`;
  const stats = tiktokStats({ siteHandle: tiktokHandle, followers: counts?.tiktok, likes: videoStats?.likes, now });
  const reels = usableInstagramReels(GSM_INSTAGRAM_REELS);
  const syncedInstagram = counts?.instagram ?? null;
  const instagramFollowers = syncedInstagram?.count ?? resolveInstagramFollowers(social.instagram_followers);
  const isTikTok = platform === "tiktok";
  const tabs: { id: Platform; label: string; icon: ReactNode }[] = [
    { id: "tiktok", label: "TikTok", icon: <TikTokIcon className="h-4 w-4" /> },
    { id: "instagram", label: "Instagram", icon: <InstagramBrandIcon className="h-4 w-4" /> },
  ];

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-label="GSM driving videos" data-testid="gsm-video-showcase">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:max-w-[1180px] lg:px-8 lg:py-16">
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <p className={eyebrow}><span className="h-px w-8 bg-accent" /> Free driving videos</p>
            <Heading className="mt-2.5 font-display text-[1.7rem] font-black leading-none tracking-tight sm:mt-4 sm:text-5xl sm:leading-[0.95] lg:text-6xl">
              Watch GSM on <span className="text-accent">{isTikTok ? "TikTok" : "Instagram"}</span>
            </Heading>
            <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 sm:mt-5 sm:gap-3">
              <img src={gsmBadge.url} width={512} height={512} loading="lazy" alt="GSM Driving School badge" className="h-10 w-10 rounded-full object-contain ring-2 ring-accent sm:h-14 sm:w-14" />
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-bold sm:text-base">
                  {isTikTok ? <TikTokIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> : <InstagramBrandIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />}
                  <span className="truncate" data-testid="showcase-handle">{isTikTok ? `@${tiktokHandle ?? ""}` : instagramHandle}</span>
                </p>
                <p className="text-xs text-primary-foreground/70 sm:text-sm">Driving tips from George and the GSM team.</p>
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="Choose TikTok or Instagram" className="grid w-full grid-cols-2 gap-1 rounded-full border border-primary-foreground/25 bg-primary-foreground/5 p-1 lg:w-72">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" role="tab" id={`gsm-videos-tab-${tab.id}`} aria-selected={platform === tab.id} aria-controls="gsm-videos-panel" onClick={() => setPlatform(tab.id)}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-accent ${platform === tab.id ? "bg-background text-primary" : "text-primary-foreground/80 hover:text-primary-foreground"}`}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div id="gsm-videos-panel" role="tabpanel" aria-labelledby={`gsm-videos-tab-${platform}`} className="mt-4 sm:mt-8">
          {isTikTok ? (
            <>
              {stats.length > 0 && (
                <dl className="grid grid-cols-2 divide-x divide-primary-foreground/15 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5" data-testid="tiktok-stats">
                  {stats.map((stat) => (
                    <div key={stat.key} className="min-w-0 px-2 py-2.5 text-center sm:px-5 sm:py-5" data-stat={stat.key} data-source={stat.source}>
                      <dd className="font-display text-[1.35rem] font-black leading-none tracking-tight text-accent sm:text-4xl">{stat.value}</dd>
                      <dt className="mt-1 text-[11px] font-semibold uppercase sm:mt-2 leading-tight tracking-[0.12em] text-primary-foreground sm:text-xs sm:tracking-[0.16em]">{stat.label}</dt>
                      <dd className="mt-0.5 text-[11px] leading-tight text-primary-foreground/60 sm:mt-1">{stat.source === "checked" && !now ? "" : stat.note}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-testid="tiktok-follow" className={`${cta} bg-tiktok text-tiktok-foreground hover:bg-tiktok/90`}><TikTokIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /> Follow on TikTok</a>
                <a href={TIKTOK_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" data-testid="tiktok-subscribe" className={`${cta} bg-accent text-accent-foreground hover:bg-accent/90`}>Subscribe on TikTok <ArrowUpRight className="hidden h-5 w-5 shrink-0 min-[400px]:block" /></a>
                <p className="col-span-2 text-[11px] leading-snug text-primary-foreground/60 sm:text-xs sm:leading-relaxed sm:max-w-56">Following is free. Subscribing is TikTok’s paid option for extra GSM lessons.</p>
              </div>

              <div className="mt-6 sm:mt-10">
                <GsmPreviewPlayer
                  clips={GSM_PREVIEWS}
                  intro={
                    <>
                      <p className={eyebrow}><span className="h-px w-8 bg-accent" /> Free preview · plays right here</p>
                      <Sub className="mt-2 font-display text-xl font-black leading-tight tracking-tight sm:mt-3 sm:text-3xl md:text-4xl">Normal stop or <span className="text-accent">emergency?</span></Sub>
                      <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-primary-foreground/75 md:block">GSM’s own moving diagram, hosted on this site. No TikTok login, no sign-up.</p>
                    </>
                  }
                />
              </div>

              <TikTokOriginals Sub={Sub} views={videoStats?.views ?? null} checkedAt={videoStats?.checkedAt ?? null} />
            </>
          ) : (
            <>
              {reels.length > 0 ? (
                <>
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-testid="instagram-follow" className={`${cta} gsm-instagram-follow`}><InstagramBrandIcon className="h-5 w-5 shrink-0" /> Follow on Instagram</a>
                  <div className="mt-6">
                    <InstagramReelRow reels={reels} profileUrl={instagramUrl} handle={instagramHandle} followers={instagramFollowers} followersSynced={syncedInstagram !== null} {...(syncedInstagram ? { followersCheckedAt: syncedInstagram.checkedAt } : {})} />
                  </div>
                </>
              ) : (
                <div className="mx-auto grid max-w-xl justify-items-center gap-3 rounded-3xl border border-primary-foreground/15 bg-primary-foreground/5 px-4 py-5 text-center sm:gap-4 sm:px-8 sm:py-10" data-testid="instagram-profile-card">
                  <img src={gsmBadge.url} width={512} height={512} loading="lazy" alt="" className="h-16 w-16 rounded-full object-contain ring-2 ring-accent sm:h-24 sm:w-24" />
                  <div className="min-w-0 max-w-full">
                    <p className="truncate font-display text-xl font-black tracking-tight sm:text-2xl">{instagramHandle}</p>
                    <p className="mt-0.5 text-sm text-primary-foreground/70 sm:mt-1">George’s School of Motoring on Instagram</p>
                    {instagramFollowers !== undefined && (
                      <p className="mt-2 flex flex-wrap items-baseline justify-center gap-x-1.5 sm:mt-3" data-testid="instagram-followers" data-source={syncedInstagram ? "synced" : "manual"}>
                        <span className="text-lg font-bold text-accent">{formatExact(instagramFollowers)}</span>
                        <span className="text-sm text-primary-foreground/75">followers</span>
                        {syncedInstagram
                          ? now > 0 && <span className="text-xs text-primary-foreground/60">· {freshnessLabel(syncedInstagram.checkedAt, now)}</span>
                          : <span className="text-xs text-primary-foreground/60" data-testid="instagram-followers-manual">· manual update</span>}
                      </p>
                    )}
                  </div>
                  <p className="hidden max-w-sm text-sm leading-relaxed text-primary-foreground/75 sm:block">GSM’s latest posts and Reels are on its Instagram profile.</p>
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer" data-testid="instagram-follow" className={`${cta} gsm-instagram-follow`}><InstagramBrandIcon className="h-5 w-5 shrink-0" /> Follow on Instagram</a>
                </div>
              )}
            </>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
