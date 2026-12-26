import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Clock, Play, Square } from "lucide-react";
import { getTikTokPlayerUrl, type GsmVideo, type GsmVideoSlot } from "@/lib/gsm-videos";

const TIKTOK_ORIGIN = "https://www.tiktok.com";
type PlayerState = "loading" | "ready" | "playing" | "paused" | "error";

/**
 * TikTok's official player for one whole post, filling its 9:16 tile. It exists only while its tile is the
 * active one, so there is never a second player or overlapping audio, and it is removed when it scrolls out
 * of view. Sound is asked for after the visitor's tap, never forced off.
 */
export function TikTokFrame({ video, onLeave }: { video: GsmVideo; onLeave: () => void }) {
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
    // Closes once it has been on screen and then scrolls away, never before the visitor has seen it.
    let seen = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) seen = true;
      else if (seen && !document.fullscreenElement) leave.current();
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

/** The post's whole 3:4 cover, uncropped, over a soft blurred copy that fills the 9:16 tile, with a play button. */
export function VideoPoster({ video, title, onPlay, buttonRef, compact = false }: {
  video: GsmVideo;
  title: string;
  onPlay: () => void;
  buttonRef?: (node: HTMLButtonElement | null) => void;
  compact?: boolean;
}) {
  return (
    <button ref={buttonRef} type="button" aria-label={`Play with sound: ${title}`} onClick={onPlay}
      className="group absolute inset-0 block h-full w-full outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-accent">
      <img src={video.coverUrl} alt="" width={300} height={400} loading="lazy" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-md" />
      <img src={video.coverUrl} alt="" width={300} height={400} loading="lazy" className="relative h-full w-full object-contain" />
      <span className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary/90 text-accent ring-2 ring-accent transition-transform group-hover:scale-105 ${compact ? "h-9 w-9" : "h-12 w-12"}`}>
        <Play className={`translate-x-px fill-current ${compact ? "h-4 w-4" : "h-5 w-5"}`} aria-hidden="true" />
      </span>
    </button>
  );
}

/** A named place whose film is not confirmed yet: clearly labelled, with no play button and no stand-in video. */
export function AwaitedTile({ title, series, compact = false }: { title: string; series: string; compact?: boolean }) {
  return (
    <div className="min-w-0" data-testid="video-awaited">
      <div className="grid aspect-[9/16] place-items-center rounded-xl border-2 border-dashed border-accent/60 bg-primary-foreground/5 p-1.5 text-center">
        <div>
          <Clock className={`mx-auto text-accent ${compact ? "h-5 w-5" : "h-7 w-7"}`} aria-hidden="true" />
          <p className={`mt-1.5 font-semibold uppercase tracking-wide text-accent ${compact ? "text-[9px]" : "text-[11px]"}`}>{series}</p>
          <p className={`mt-1 text-primary-foreground/75 ${compact ? "text-[11px]" : "text-xs"}`}>Awaiting exact post link</p>
        </div>
      </div>
      <p className={`mt-1.5 font-semibold leading-tight ${compact ? "text-[11px]" : "text-xs sm:text-sm"}`}>{title}</p>
    </div>
  );
}

/** Stop and the direct link to the exact post, shown beside an active player. */
export function PlayerActions({ video, title, onStop }: { video: GsmVideo; title: string; onStop: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 text-xs font-semibold text-accent">
      <button type="button" data-testid="video-stop" onClick={onStop}
        className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
        <Square className="h-3 w-3 fill-current" aria-hidden="true" /> Stop
      </button>
      <a href={video.url} target="_blank" rel="noopener noreferrer" data-testid="tiktok-post-link" aria-label={`Not playing? Open on TikTok: ${title}`}
        className="inline-flex min-h-11 items-center gap-0.5 underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
        Open on TikTok <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

/**
 * One 9:16 tile: the post's own cover with a play button until tapped, then TikTok's player in the same place.
 * TikTok is contacted only after that tap.
 */
export function TikTokTile({ video, active, onPlay, onStop }: { video: GsmVideo; active: boolean; onPlay: () => void; onStop: () => void }) {
  const poster = useRef<HTMLButtonElement | null>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!active && refocus.current) { refocus.current = false; poster.current?.focus(); }
  }, [active]);

  return (
    <div className="min-w-0" data-video-id={video.id} data-active={active}>
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-accent/50 bg-black">
        {active ? <TikTokFrame video={video} onLeave={onStop} /> : <VideoPoster video={video} title={video.title} onPlay={onPlay} buttonRef={(node) => { poster.current = node; }} />}
      </div>
      <p className="mt-1.5 line-clamp-3 text-xs font-semibold leading-tight sm:text-sm">{video.title}</p>
      {active && <PlayerActions video={video} title={video.title} onStop={() => { refocus.current = true; onStop(); }} />}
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

/** Six handpicked lessons in the owner's fixed order as 9:16 tiles, two across and three down. One plays at a time, inside its tile. */
export function GsmVideoGrid({ slots }: { slots: GsmVideoSlot[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stop] = useState(() => () => setActiveId(null));
  useEscapeToStop(activeId, stop);
  return (
    <>
      <ul className="mx-auto grid max-w-[380px] grid-cols-2 gap-x-3 gap-y-4" data-testid="gsm-video-grid">
        {slots.map((slot) => (
          <li key={slot.key} className="min-w-0" data-slot={slot.key}>
            {slot.kind === "video"
              ? <TikTokTile video={slot.video} active={activeId === slot.video.id} onPlay={() => setActiveId(slot.video.id)} onStop={stop} />
              : <AwaitedTile title={slot.title} series={slot.series} />}
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-3 max-w-[380px] text-center text-xs leading-snug text-primary-foreground/70">Tap a video to play the full original here with sound. This loads TikTok's player, which may set its own cookies.</p>
    </>
  );
}
