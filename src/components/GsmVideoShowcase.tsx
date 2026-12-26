import { TikTokIcon } from "@/components/TikTokIcon";
import { GsmVideoGrid } from "@/components/GsmVideoGrid";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import gsmBadge from "@/assets/gsm-purple-badge.png.asset.json";
import { GSM_VIDEO_SLOTS } from "@/lib/gsm-videos";
import { tiktokUsername } from "@/lib/social-followers";
import { safeProfileUrl } from "@/lib/social-profile";
import { TIKTOK_PROFILE_URL, resolveTiktokUrl } from "@/lib/tiktok";

type Props = { headingLevel?: "h1" | "h2" };

/** The Videos page: six handpicked newest lessons in a fixed order (never ranked by views) as 9:16 tiles, two across and three down. The follow cards and counter sit below it on the page (`SocialProfileCards`). */
export function GsmVideoShowcase({ headingLevel = "h1" }: Props) {
  const { social } = useSiteSettings();
  const tiktokUrl = safeProfileUrl(resolveTiktokUrl(social.tiktok), TIKTOK_PROFILE_URL);
  const handle = tiktokUsername(tiktokUrl);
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
        <div className="mt-5">
          <GsmVideoGrid slots={GSM_VIDEO_SLOTS} />
        </div>
      </div>
    </section>
  );
}
