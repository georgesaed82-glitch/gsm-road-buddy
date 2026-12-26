import { useEffect, useRef, useState } from "react";
import { Clock, Pause, Play, Volume2 } from "lucide-react";
import { TikTokTile, useEscapeToStop } from "@/components/GsmVideoGrid";
import { useWebsitePlays } from "@/hooks/useWebsitePlays";
import type { GsmPreview } from "@/lib/gsm-previews";
import { HOME_VIDEO_SLOTS } from "@/lib/home-videos";
import { createPlayMeter, readSessionPlays, writeSessionPlays } from "@/lib/website-plays";

const browserSession = () => { try { return window.sessionStorage; } catch { return null; } };

/**
 * The site-hosted clip: plays muted and inline when it scrolls into view, pauses when it leaves, and falls
 * back to a play button where the browser refuses autoplay or the visitor prefers reduced motion.
 * The file has no sound, so "Play full film with sound" swaps in the full TikTok original.
 */
function HostedTile({ preview, held, onFullFilm }: { preview: GsmPreview; held: boolean; onFullFilm: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const meter = useRef<ReturnType<typeof createPlayMeter> | null>(null);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { plays, count } = useWebsitePlays(inView);
  const eligible = inView && pageVisible && !held;

  useEffect(() => {
    setWanted(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    meter.current = createPlayMeter(readSessionPlays(browserSession()));
    const node = box.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(!!entry && entry.isIntersecting), { threshold: 0.6 });
    observer.observe(node);
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (eligible && wanted) node.play().catch(() => { /* autoplay refused: the play button stays */ });
    else node.pause();
  }, [eligible, wanted]);

  const total = plays?.[preview.id] ?? 0;
  return (
    <div className="min-w-0" data-testid="home-hosted-video">
      <div ref={box} className="relative aspect-[9/16] overflow-hidden rounded-xl border border-accent/50 bg-black">
        <video ref={video} src={preview.videoUrl} poster={preview.posterUrl} muted playsInline loop preload="metadata" width={360} height={640}
          className="h-full w-full object-contain"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            if (!meter.current?.add(preview.id, event.currentTarget.currentTime, eligible)) return;
            writeSessionPlays(browserSession(), meter.current.counted());
            count(preview.id);
          }} />
        <button type="button" aria-label={`${playing ? "Pause" : "Play"}: ${preview.title}`} data-testid="home-hosted-toggle"
          onClick={() => setWanted(!playing)}
          className="group absolute inset-0 grid place-items-center outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-accent">
          {playing ? (
            <span className="absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-primary/85 text-accent ring-1 ring-accent"><Pause className="h-4 w-4 fill-current" aria-hidden="true" /></span>
          ) : (
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/90 text-accent ring-2 ring-accent"><Play className="h-5 w-5 translate-x-px fill-current" aria-hidden="true" /></span>
          )}
        </button>
      </div>
      <p className="mt-1.5 text-xs font-semibold leading-tight sm:text-sm">{preview.title}</p>
      {total > 0 && <p className="text-[11px] leading-tight text-primary-foreground/65">{new Intl.NumberFormat("en-GB").format(total)} plays on this site</p>}
      <button type="button" onClick={onFullFilm} data-testid="home-full-film"
        className="inline-flex min-h-11 items-center gap-1.5 text-left text-xs font-semibold text-accent underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" /> Play full film with sound
      </button>
    </div>
  );
}

/** Home's three videos in a finger-swipe row with scroll snap. Only one thing plays at a time. */
export function HomeVideoCarousel() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stop] = useState(() => () => setActiveId(null));
  useEscapeToStop(activeId, stop);

  return (
    <div className="mt-6" data-testid="home-video-carousel">
      <h3 className="text-center font-display text-xl font-bold leading-tight">Watch <span className="text-accent">GSM</span> videos</h3>
      <p className="mt-0.5 text-center text-xs text-primary-foreground/70 md:hidden">Swipe sideways for more</p>
      <ul tabIndex={0} aria-label="GSM videos. Swipe or scroll sideways for more."
        className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 outline-hidden [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-accent sm:-mx-6 sm:px-6 md:justify-center">
        {HOME_VIDEO_SLOTS.map((slot, index) => (
          <li key={slot.key} className="w-[58vw] max-w-[220px] shrink-0 snap-center" data-slot={slot.key} data-position={index + 1}>
            {slot.kind === "hosted" ? (
              activeId === slot.original.id
                ? <TikTokTile video={slot.original} title={slot.preview.title} active onPlay={() => setActiveId(slot.original.id)} onStop={stop} />
                : <HostedTile preview={slot.preview} held={activeId !== null} onFullFilm={() => setActiveId(slot.original.id)} />
            ) : slot.kind === "tiktok" ? (
              <TikTokTile video={slot.video} active={activeId === slot.video.id} onPlay={() => setActiveId(slot.video.id)} onStop={stop} />
            ) : (
              <div data-testid="home-video-awaited">
                <div className="grid aspect-[9/16] place-items-center rounded-xl border-2 border-dashed border-accent/60 bg-primary-foreground/5 p-3 text-center">
                  <div>
                    <Clock className="mx-auto h-7 w-7 text-accent" aria-hidden="true" />
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-accent">{slot.series}</p>
                    <p className="mt-1 font-display text-lg font-bold leading-tight">{slot.title}</p>
                    <p className="mt-2 text-xs text-primary-foreground/75">Coming soon</p>
                  </div>
                </div>
                <p className="mt-1.5 text-xs font-semibold leading-tight sm:text-sm">{slot.title}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
