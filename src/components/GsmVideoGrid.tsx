import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowUpRight, Play, X } from "lucide-react";
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getTikTokPlayerUrl, type GsmVideo } from "@/lib/gsm-videos";

const TIKTOK_ORIGIN = "https://www.tiktok.com";
/** 89439 → "89.4K", matching how TikTok itself rounds. */
const compactViews = (n: number) => {
  const short = (value: number, unit: string) => `${value.toFixed(1).replace(/\.0$/, "")}${unit}`;
  return n >= 1_000_000 ? short(n / 1_000_000, "M") : n >= 1_000 ? short(n / 1_000, "K") : String(n);
};
type PlayerState = "loading" | "ready" | "playing" | "paused" | "error";

/**
 * One official TikTok player for one whole post. It exists only while the viewer is open, so there is never
 * a second player, overlapping audio or playback off screen. Sound is asked for, never forced off.
 */
function TikTokViewer({ video }: { video: GsmVideo }) {
  const frame = useRef<HTMLIFrameElement>(null);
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
        // The visitor's tap opened this viewer, so ask for voice and playback; the browser may still refuse.
        if (autoplay) { send("unMute"); send("play"); }
      } else if (message["type"] === "onStateChange") {
        if (message["value"] === 1) setState("playing");
        else if (message["value"] === 2 || message["value"] === 0) setState("paused");
      } else if (message["type"] === "onError") {
        setState("error");
      }
    };
    const onVisibility = () => { if (document.visibilityState !== "visible") send("pause"); };
    window.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [video.id, autoplay]);

  return (
    <>
      <iframe ref={frame} src={getTikTokPlayerUrl(video.id, { autoplay })} title={`TikTok player: ${video.title}`}
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        data-testid="tiktok-player" data-state={state}
        className="mx-auto aspect-[9/16] max-w-[340px] rounded-xl border-0 bg-black"
        style={{ width: "min(100%, calc((100svh - 11rem) * 9 / 16))" }} />
      <p className="text-center text-xs leading-snug text-primary-foreground/75" role="status" data-testid="tiktok-player-status">
        {state === "error" ? "This video could not be played here."
          : state === "loading" ? "Loading TikTok's player…"
          : state === "playing" ? "Playing with sound where your browser allows. Sound, pause and full screen are in the player."
          : "Tap play in the player to watch with sound."}
      </p>
      <a href={video.url} target="_blank" rel="noopener noreferrer" data-testid="tiktok-post-link"
        className="mx-auto inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold text-accent underline underline-offset-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
        Not playing? Open this video on TikTok <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </>
  );
}

/** Six full TikTok originals as square tiles, always three across. TikTok loads only after a tile is tapped. */
export function GsmVideoGrid({ videos, views }: { videos: GsmVideo[]; views?: Record<string, number> | null }) {
  const [selected, setSelected] = useState<GsmVideo | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  return (
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
      <ul className="mx-auto grid max-w-[520px] grid-cols-3 gap-2 sm:gap-3" data-testid="gsm-video-grid">
        {videos.map((video) => {
          const count = views?.[video.id];
          return (
            <li key={video.id} className="min-w-0">
              <button type="button" aria-label={`Play with sound: ${video.title}`} data-video-id={video.id}
                onClick={(event) => { opener.current = event.currentTarget; setSelected(video); }}
                className="group block w-full min-w-0 rounded-xl text-left outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
                <span className="relative block aspect-square overflow-hidden rounded-xl border border-accent/50 bg-primary-foreground/5">
                  <img src={video.coverUrl} alt="" width={300} height={400} loading="lazy" className="h-full w-full object-cover object-[50%_88%]" />
                  <span className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-primary/90 text-accent ring-1 ring-accent sm:h-9 sm:w-9"><Play className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" aria-hidden="true" /></span>
                </span>
                <span className="mt-1.5 block text-xs font-semibold leading-tight sm:text-sm">{video.label}</span>
                {count !== undefined && <span className="block text-[11px] leading-tight text-primary-foreground/65">{compactViews(count)} views</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mx-auto mt-3 max-w-[520px] text-center text-xs leading-snug text-primary-foreground/70">Tap a video to play the full original with sound. This loads TikTok's player, which may set its own cookies.</p>
      {selected && (
        <DialogPortal>
          <DialogOverlay className="z-[200]" />
          <DialogPrimitive.Content aria-describedby="gsm-viewer-description" onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
            className="fixed left-1/2 top-1/2 z-[201] grid max-h-[100svh] w-[calc(100%_-_1rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-1.5 overflow-y-auto rounded-2xl border border-accent/50 bg-primary px-3 pb-2 pt-1.5 text-primary-foreground shadow-xl">
            <div className="flex min-h-11 items-center justify-between gap-2">
              <DialogTitle className="text-sm leading-snug">{selected.title}</DialogTitle>
              <DialogPrimitive.Close aria-label="Close video" className="grid h-11 w-11 shrink-0 place-items-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-accent"><X className="h-5 w-5" /></DialogPrimitive.Close>
            </div>
            <DialogDescription id="gsm-viewer-description" className="sr-only">Full original GSM video in TikTok's player. Play, pause, sound and full screen are inside the player. Escape closes the viewer.</DialogDescription>
            <TikTokViewer key={selected.id} video={selected} />
          </DialogPrimitive.Content>
        </DialogPortal>
      )}
    </Dialog>
  );
}
