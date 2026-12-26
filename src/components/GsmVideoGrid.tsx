import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play, Square } from "lucide-react";
import { getTikTokPlayerUrl, type GsmVideo } from "@/lib/gsm-videos";

const TIKTOK_ORIGIN = "https://www.tiktok.com";
/** 89439 → "89.4K", matching how TikTok itself rounds. */
export const compactViews = (n: number) => {
  const short = (value: number, unit: string) => `${value.toFixed(1).replace(/\.0$/, "")}${unit}`;
  return n >= 1_000_000 ? short(n / 1_000_000, "M") : n >= 1_000 ? short(n / 1_000, "K") : String(n);
};
type PlayerState = "loading" | "ready" | "playing" | "paused" | "error";

/**
 * TikTok's official player for one whole post, filling its 9:16 tile. It exists only while its tile is the
 * active one, so there is never a second player or overlapping audio, and it is removed when it scrolls out
 * of view. Sound is asked for after the visitor's tap, never forced off.
 */
function TikTokFrame({ video, onLeave }: { video: GsmVideo; onLeave: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const leave = useRef(onLeave);
  leave.current = onLeave;
  const [autoplay] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [state, setState] = useState<PlayerState>("loading");

  useEffect(() => {
    document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => media.pause());
    const send = (type: string) => frame.current?.contentWindow?.postMessage({ type, "x-tiktok-player": true }, TIKTOK_ORIGIN);
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== TIKTOK_ORIGIN || event.source !== frame.current?.contentWindow) return;
      const data: unknown = event.data;
      if (typeof data !== "object" || data === null) return;
      const message = data as Record<string, unknown>;
      if (message["x-tiktok-player"] !== true) return;
      if (message["type"] === "onPlayerReady") {
        setState("ready");
        // The visitor's tap started this player, so ask for voice and playback; the browser may still refuse.
        if (autoplay) { send("unMute"); send("play"); }
      } else if (message["type"] === "onStateChange") {
        if (message["value"] === 1) setState("playing");
        else if (message["value"] === 2 || message["value"] === 0) setState("paused");
      } else if (message["type"] === "onError") {
        setState("error");
      }
    };
    const onVisibility = () => { if (document.visibilityState !== "visible") send("pause"); };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting && !document.fullscreenElement) leave.current();
    }, { threshold: 0.2 });
    if (frame.current) observer.observe(frame.current);
    window.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [video.id, autoplay]);

  return (
    <iframe ref={frame} src={getTikTokPlayerUrl(video.id, { autoplay })} title={`TikTok player: ${video.title}`}
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
      data-testid="tiktok-player" data-state={state} className="absolute inset-0 h-full w-full border-0 bg-black" />
  );
}

/**
 * One 9:16 tile: the post's own cover with a play button until tapped, then TikTok's player in the same place.
 * TikTok is contacted only after that tap.
 */
export function TikTokTile({ video, active, onPlay, onStop, views, title }: {
  video: GsmVideo;
  active: boolean;
  onPlay: () => void;
  onStop: () => void;
  views?: number | undefined;
  title?: string;
}) {
  const poster = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!active && refocus.current) { refocus.current = false; poster.current?.focus(); }
  }, [active]);
  const shownTitle = title ?? video.title;

  return (
    <div className="min-w-0" data-video-id={video.id} data-active={active}>
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-accent/50 bg-black">
        {active ? (
          <TikTokFrame video={video} onLeave={onStop} />
        ) : (
          <button ref={poster} type="button" aria-label={`Play with sound: ${shownTitle}`} onClick={onPlay}
            className="group absolute inset-0 block h-full w-full outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-accent">
            {/* The post's whole 3:4 cover, uncropped, over a soft blurred copy that fills the 9:16 tile. */}
            <img src={video.coverUrl} alt="" width={300} height={400} loading="lazy" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-md" />
            <img src={video.coverUrl} alt="" width={300} height={400} loading="lazy" className="relative h-full w-full object-contain" />
            <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary/90 text-accent ring-2 ring-accent transition-transform group-hover:scale-105">
              <Play className="h-5 w-5 translate-x-px fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <p className="mt-1.5 line-clamp-3 text-xs font-semibold leading-tight sm:text-sm">{shownTitle}</p>
      {views !== undefined && <p className="text-[11px] leading-tight text-primary-foreground/65" data-testid="video-views">{compactViews(views)} views</p>}
      {active && (
        <div className="flex flex-wrap items-center gap-x-3 text-xs font-semibold text-accent">
          <button type="button" data-testid="video-stop" onClick={() => { refocus.current = true; onStop(); }}
            className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
            <Square className="h-3 w-3 fill-current" aria-hidden="true" /> Stop
          </button>
          <a href={video.url} target="_blank" rel="noopener noreferrer" data-testid="tiktok-post-link" aria-label={`Open on TikTok: ${shownTitle}`}
            className="inline-flex min-h-11 items-center gap-0.5 underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
            TikTok <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

/** Escape stops whichever player is active. */
export function useEscapeToStop(activeId: string | null, stop: () => void) {
  useEffect(() => {
    if (activeId === null) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") stop(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, stop]);
}

/** Six full TikTok originals as 9:16 tiles, two across and three down. One plays at a time, inside its tile. */
export function GsmVideoGrid({ videos, views }: { videos: GsmVideo[]; views?: Record<string, number> | null }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stop] = useState(() => () => setActiveId(null));
  useEscapeToStop(activeId, stop);
  return (
    <>
      <ul className="mx-auto grid max-w-[440px] grid-cols-2 gap-x-3 gap-y-4" data-testid="gsm-video-grid">
        {videos.map((video) => (
          <li key={video.id} className="min-w-0">
            <TikTokTile video={video} active={activeId === video.id} onPlay={() => setActiveId(video.id)} onStop={stop} views={views?.[video.id]} />
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-3 max-w-[440px] text-center text-xs leading-snug text-primary-foreground/70">Tap a video to play the full original here with sound. This loads TikTok's player, which may set its own cookies.</p>
    </>
  );
}
