import { useEffect } from "react";
import { ExternalLink, Play, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TikTokIcon } from "@/components/TikTokIcon";
import { setActiveGsmVideo, useActiveGsmVideo } from "@/lib/activeGsmVideo";
import { getTikTokPlayerUrl, type GsmVideo } from "@/lib/gsm-videos";

type GsmVideoCardProps = {
  video: GsmVideo;
  titleAs?: "h2" | "h3";
  /** Shown above the title, e.g. "Featured video". */
  badge?: string;
  /** Load the cover straight away when the card is at the top of the page. */
  eagerCover?: boolean;
};

/**
 * Cover image first; TikTok's official player loads only after the visitor chooses it,
 * starts muted, and closes when another card is opened.
 */
export function GsmVideoCard({ video, titleAs = "h3", badge, eagerCover = false }: GsmVideoCardProps) {
  const isActive = useActiveGsmVideo() === video.id;
  const Title = titleAs;

  // Leaving the page closes this card's player.
  useEffect(() => () => setActiveGsmVideo(null), []);

  return (
    <article
      data-gsm-video={video.id}
      className="mx-auto w-full max-w-[390px] overflow-hidden rounded-2xl border-2 border-primary/25 bg-card text-foreground box-3d"
    >
      <div className="relative aspect-[325/578] w-full bg-primary">
        {isActive ? (
          <iframe
            key={video.id}
            src={getTikTokPlayerUrl(video.id)}
            title={`${video.title} — TikTok player`}
            className="absolute inset-0 h-full w-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setActiveGsmVideo(video.id)}
            className="group absolute inset-0 block h-full w-full text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent"
            aria-label={`Load and play ${video.title} on TikTok, initially muted`}
          >
            <img
              src={video.coverUrl}
              alt={`${video.title} — GSM video cover`}
              className="absolute inset-0 h-full w-full object-contain"
              loading={eagerCover ? "eager" : "lazy"}
              decoding="async"
            />
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-tiktok text-tiktok-foreground shadow-lg transition-transform group-hover:scale-105 group-focus-visible:scale-105">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
            <span className="absolute inset-x-4 bottom-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-background/95 px-4 py-2 text-center text-sm font-semibold text-primary shadow-md">
              <TikTokIcon className="h-4 w-4 shrink-0" /> Load official TikTok player
            </span>
          </button>
        )}
      </div>
      <div className="p-4">
        {badge ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">{badge}</p>
        ) : null}
        <Title className="font-sans text-base font-semibold leading-snug text-foreground">{video.title}</Title>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm" className="min-h-11 border-primary/30 text-primary">
            <a href={video.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${video.title} on TikTok`}>
              <ExternalLink className="h-4 w-4" /> Open on TikTok
            </a>
          </Button>
          {isActive ? (
            <Button type="button" variant="ghost" size="sm" className="min-h-11 text-primary" onClick={() => setActiveGsmVideo(null)}>
              <X className="h-4 w-4" /> Close player
            </Button>
          ) : (
            <span className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs text-muted-foreground">
              <VolumeX className="h-4 w-4" aria-hidden="true" /> Starts muted
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
