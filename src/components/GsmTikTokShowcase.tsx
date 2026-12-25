import { useEffect, useRef, useState, type ReactNode } from "react";
import { ExternalLink, X } from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";
import gsmSocialProfile from "@/assets/gsm-social-profile.jpeg.asset.json";
import { INSTAGRAM_PROFILE_URL, resolveInstagramFollowers, resolveInstagramUrl } from "@/lib/instagram";

import { safeProfileUrl } from "@/lib/social-profile";
import { ArrowUpRight } from "lucide-react";
import { useSocialFollowers } from "@/hooks/useSocialFollowers";
import { freshnessLabel, type PublicFollowerCount } from "@/lib/social-followers";
import { InstagramReelRow } from "@/components/InstagramReelRow";
import { GSM_INSTAGRAM_REELS, usableInstagramReels } from "@/lib/instagram-reels";

type Props = {
  headingLevel?: "h1" | "h2";
  children?: ReactNode;
  platform?: "instagram" | "tiktok";
  /** Adds a compact TikTok profile link under an Instagram showcase (homepage). */
  showTikTokLink?: boolean;
};

const followerFormatter = new Intl.NumberFormat("en-GB");

/** A confirmed count with the time the site last checked it. Renders nothing without a real number. */
function FollowerLine({ value, testId }: { value: PublicFollowerCount | null | undefined; testId: string }) {
  if (!value) return null;
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 leading-6" data-testid={testId}>
      <span className="text-lg font-bold text-primary-foreground">{followerFormatter.format(value.count)}</span>
      <span className="text-sm text-primary-foreground/75">followers · {freshnessLabel(value.checkedAt, Date.now())}</span>
    </p>
  );
}

/** A visitor's explicit choice is required before contacting either social service. */
function ProfilePreview({ platform, url, handle }: { platform: "instagram" | "tiktok"; url: string; handle: string }) {
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [height, setHeight] = useState(600);
  const frame = useRef<HTMLIFrameElement>(null);
  const name = platform === "instagram" ? "Instagram" : "TikTok";
  const Icon = platform === "instagram" ? InstagramBrandIcon : TikTokIcon;
  const profile = new URL(url);
  const embedUrl = platform === "tiktok"
    ? `${profile.origin}/embed/${profile.pathname.replace(/^\//, "")}?lang=en-GB`
    : `${url.replace(/\/$/, "")}/embed/`;

  useEffect(() => {
    if (!requested) return;
    const timeout = window.setTimeout(() => { setRequested(false); setUnavailable(true); }, 12000);
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.origin !== new URL(url).origin) return;
      let data = event.data;
      if (typeof data === "string") { try { data = JSON.parse(data); } catch { return; } }
      const measured = Number(data?.height ?? data?.data?.height ?? data?.details?.height);
      // Show only a profile that has reported its rendered dimensions, not an empty/error frame.
      if (!Number.isFinite(measured) || measured < 200 || measured > 2200) return;
      setHeight(measured);
      setReady(true);
      window.clearTimeout(timeout);
    }
    window.addEventListener("message", receive);
    return () => { window.clearTimeout(timeout); window.removeEventListener("message", receive); };
  }, [requested, url]);

  return (
    <div className="relative mx-auto w-full max-w-[540px] overflow-hidden rounded-3xl border-2 border-accent/50 bg-card text-foreground shadow-xl" data-testid={`${platform}-profile-preview`}>
      {!ready && <div className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
        <img src={gsmSocialProfile.url} width={569} height={569} loading="lazy" alt="GSM Driving School car-and-trees profile photo" className="h-24 w-24 rounded-full object-cover ring-2 ring-accent" />
        <Icon className="h-8 w-8" />
        <h3 className="font-display text-xl font-semibold">GSM on {name}</h3>
        <p className="break-all font-semibold text-primary">{handle}</p>
        <p className="text-sm text-muted-foreground">Driving tips from George and the GSM team. Browse our latest posts{platform === "instagram" ? " and Reels" : ""} on {name}.</p>
        <Button type="button" className="min-h-12 w-full whitespace-normal rounded-xl" disabled={requested} onClick={() => { setUnavailable(false); setRequested(true); }}>
          {requested ? `Opening ${name} preview…` : `Load ${name} profile preview`}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">{unavailable ? `The ${name} preview is unavailable here. Open our profile directly to see the latest posts.` : `Choose to load ${name}’s official profile embed. You can also open the profile directly.`}</p>
      </div>}
      {requested && <iframe ref={frame} src={embedUrl} title={`GSM ${name} official profile preview`} style={{ height, visibility: ready ? "visible" : "hidden", position: ready ? "relative" : "absolute", top: 0 }} aria-hidden={!ready} tabIndex={ready ? 0 : -1} className="w-full border-0" onError={() => { setRequested(false); setUnavailable(true); setReady(false); }} />}
      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border p-4">
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4"><ExternalLink className="h-4 w-4" /> Open {name}</a>
        {requested && <Button type="button" variant="ghost" className="min-h-11" onClick={() => { setRequested(false); setReady(false); }}><X className="h-4 w-4" /> Close preview</Button>}
      </div>
    </div>
  );
}

export function GsmTikTokShowcase({ headingLevel = "h2", children, platform = "tiktok", showTikTokLink = false }: Props) {
  const { social } = useSiteSettings();
  const url = platform === "instagram"
    ? safeProfileUrl(resolveInstagramUrl(social.instagram), INSTAGRAM_PROFILE_URL)
    : safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const name = platform === "instagram" ? "Instagram" : "TikTok";
  const handle = `@${new URL(url).pathname.split("/").filter(Boolean)[0]?.replace(/^@/, "") ?? ""}`;
  const Icon = platform === "instagram" ? InstagramBrandIcon : TikTokIcon;
  const Heading = headingLevel;
  // Real GSM Reels replace the Instagram profile preview; TikTok always keeps its profile embed.
  const reels = platform === "instagram" ? usableInstagramReels(GSM_INSTAGRAM_REELS) : [];
  // The automatic count wins once a check has succeeded; until then the manual snapshot stays.
  const counts = useSocialFollowers();
  const synced = platform === "instagram" ? counts?.instagram ?? null : null;
  const instagramFollowers = platform === "instagram"
    ? synced?.count ?? resolveInstagramFollowers(social.instagram_followers, url)
    : undefined;
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const tiktokHandle = `@${new URL(tiktokUrl).pathname.split("/").filter(Boolean)[0]?.replace(/^@/, "") ?? ""}`;

  return (
    <section className="border-y border-border bg-primary text-primary-foreground" aria-label={`GSM ${name} showcase`}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:max-w-[1180px] lg:px-8 lg:py-12">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-primary-foreground/70"><span className="h-px w-8 bg-accent" /> Free driving videos</div>
        <Heading className="mt-4 font-display text-3xl font-medium leading-tight sm:text-4xl lg:text-[34px]">Watch GSM on <span className="italic text-accent">{name}</span></Heading>
        <p className="mx-auto mt-3 hidden max-w-2xl text-center text-primary-foreground/80 lg:block">Clear, practical driving tips from George and the GSM team, with step-by-step visual explanations.</p>
        <p className="mt-4 break-all font-semibold text-primary-foreground">{handle}</p>
        {platform === "tiktok" && <FollowerLine value={counts?.tiktok} testId="tiktok-followers" />}
        <Button asChild size="lg" className={`mt-5 min-h-12 w-full whitespace-normal rounded-2xl px-4 py-3 text-base font-bold shadow-lg sm:max-w-[540px] ${platform === "instagram" ? "gsm-instagram-follow" : "bg-tiktok text-tiktok-foreground hover:bg-tiktok/90"}`}>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2"><Icon className="h-6 w-6 shrink-0" /> Watch &amp; Follow on {name}</a>
        </Button>
        <div className="mt-6">{platform === "instagram" && reels.length > 0
          ? <InstagramReelRow reels={reels} profileUrl={url} handle={handle} followers={instagramFollowers} followersSynced={synced !== null} {...(synced ? { followersCheckedAt: synced.checkedAt } : {})} />
          : <ProfilePreview key={url} platform={platform} url={url} handle={handle} />}</div>
        {platform === "instagram" && showTikTokLink && (
          <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" data-testid="tiktok-profile-link" className="mx-auto mt-4 grid min-h-14 w-full max-w-[540px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-accent/50 bg-primary-foreground/5 px-4 py-3 outline-hidden transition-colors hover:bg-primary-foreground/10 focus-visible:ring-3 focus-visible:ring-accent">
            <TikTokIcon className="h-7 w-7 shrink-0" />
            <span className="min-w-0">
              <span className="block font-semibold">GSM on TikTok</span>
              <span className="block break-all text-sm text-primary-foreground/75">{tiktokHandle}</span>
              {counts?.tiktok && <span className="block text-sm text-primary-foreground/75" data-testid="tiktok-followers"><span className="font-bold text-primary-foreground">{followerFormatter.format(counts.tiktok.count)}</span> followers · {freshnessLabel(counts.tiktok.checkedAt, Date.now())}</span>}
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          </a>
        )}
        {children}
        <p className="mx-auto mt-8 max-w-2xl text-center text-primary-foreground/80 lg:hidden">Clear, practical driving tips from George and the GSM team, with step-by-step visual explanations.</p>
      </div>
    </section>
  );
}
