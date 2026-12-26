import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { AwaitedTile, PlayerActions, TikTokFrame, VideoPoster, useEscapeToStop } from "@/components/GsmVideoGrid";
import { useWebsitePlays } from "@/hooks/useWebsitePlays";
import type { GsmPreview } from "@/lib/gsm-previews";
import type { GsmVideo } from "@/lib/gsm-videos";
import { HOME_VIDEO_SLOTS } from "@/lib/home-videos";
import { createPlayMeter, readSessionPlays, writeSessionPlays } from "@/lib/website-plays";

const browserSession = () => { try { return window.sessionStorage; } catch { return null; } };

/**
 * The site-hosted clip: plays muted and inline when it scrolls into view, pauses when it leaves, and falls
 * back to a play button where the browser refuses autoplay or the visitor prefers reduced motion.
 * The file has no sound, so "Full film, sound on" opens the full TikTok original under the row.
 */
function HostedTile({ preview, held, onFullFilm, fullFilmRef }: { preview: GsmPreview; held: boolean; onFullFilm: () => void; fullFilmRef: (node: HTMLButtonElement | null) => void }) {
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
            <span className="absolute bottom-1 right-1 grid h-8 w-8 place-items-center rounded-full bg-primary/85 text-accent ring-1 ring-accent"><Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" /></span>
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/90 text-accent ring-2 ring-accent"><Play className="h-4 w-4 translate-x-px fill-current" aria-hidden="true" /></span>
          )}
        </button>
      </div>
      <p className="mt-1.5 text-[11px] font-semibold leading-tight sm:text-sm">{preview.title}</p>
      {total > 0 && <p className="text-[10px] leading-tight text-primary-foreground/65 sm:text-[11px]">{new Intl.NumberFormat("en-GB").format(total)} plays on this site</p>}
      <button type="button" ref={fullFilmRef} onClick={onFullFilm} data-testid="home-full-film" aria-label={`Play the full film with sound: ${preview.title}`}
        className="inline-flex min-h-11 items-center gap-1 text-left text-[11px] font-semibold leading-tight text-accent underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent sm:text-xs">
        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Full film, sound on
      </button>
    </div>
  );
}

/**
 * Home's three videos, all visible at once in one compact three-column row (no sideways scrolling).
 * The tiles are small, so a tapped TikTok original plays in a comfortably sized player directly under the row;
 * only one thing plays at a time, and the player closes when it scrolls out of view.
 */
export function HomeVideoGrid() {
  const [active, setActive] = useState<{ video: GsmVideo; title: string } | null>(null);
  const [stop] = useState(() => () => setActive(null));
  const openers = useRef(new Map<string, HTMLButtonElement | null>());
  const refocus = useRef<string | null>(null);
  useEscapeToStop(active?.video.id ?? null, stop);
  useEffect(() => {
    if (active || !refocus.current) return;
    openers.current.get(refocus.current)?.focus();
    refocus.current = null;
  }, [active]);
  // The player opens under the row, so bring it fully onto the screen, below the sticky header.
  const panel = useRef<HTMLDivElement>(null);
  const activeId = active?.video.id ?? null;
  useEffect(() => {
    if (activeId) panel.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [activeId]);
  const remember = (id: string) => (node: HTMLButtonElement | null) => { openers.current.set(id, node); };

  return (
    <div className="mt-6" data-testid="home-video-grid">
      <h3 className="text-center font-display text-xl font-bold leading-tight">Watch <span className="text-accent">GSM</span> videos</h3>
      <ul className="mx-auto mt-3 grid max-w-[420px] grid-cols-3 items-start gap-2 sm:gap-3">
        {HOME_VIDEO_SLOTS.map((slot, index) => (
          <li key={slot.key} className="min-w-0" data-slot={slot.key} data-position={index + 1}>
            {slot.kind === "hosted" ? (
              <HostedTile preview={slot.preview} held={active !== null} fullFilmRef={remember(slot.original.id)}
                onFullFilm={() => setActive({ video: slot.original, title: slot.preview.title })} />
            ) : slot.kind === "video" ? (
              <div className="min-w-0" data-video-id={slot.video.id}>
                <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-accent/50 bg-black">
                  <VideoPoster video={slot.video} title={slot.video.title} compact buttonRef={remember(slot.video.id)}
                    onPlay={() => setActive({ video: slot.video, title: slot.video.title })} />
                </div>
                <p className="mt-1.5 text-[11px] font-semibold leading-tight sm:text-sm">{slot.video.title}</p>
              </div>
            ) : (
              <AwaitedTile title={slot.title} series={slot.series} compact />
            )}
          </li>
        ))}
      </ul>
      {active && (
        <div ref={panel} className="mx-auto mt-3 scroll-mt-(--gsm-anchor-offset)" data-testid="home-video-player"
          // Sized from the screen height so the title, whole 9:16 player and its Stop/TikTok links fit below the sticky header.
          style={{ width: "clamp(130px, calc((100svh - var(--site-header-h, 13.5rem) - 9.5rem) * 9 / 16), min(62vw, 240px))" }} data-video-id={active.video.id}>
          <p className="mb-1.5 text-center text-xs font-semibold leading-tight">{active.title}</p>
          <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-accent/50 bg-black">
            <TikTokFrame key={active.video.id} video={active.video} onLeave={stop} />
          </div>
          <div className="flex justify-center"><PlayerActions video={active.video} title={active.title} onStop={() => { refocus.current = active.video.id; stop(); }} /></div>
        </div>
      )}
    </div>
  );
}
