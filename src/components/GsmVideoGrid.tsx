import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Play, X } from "lucide-react";
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { availableGsmVideos, type GsmPreview } from "@/lib/gsm-previews";
import { createPlayMeter, readSessionPlays, writeSessionPlays } from "@/lib/website-plays";
import { useWebsitePlays } from "@/hooks/useWebsitePlays";

function HostedViewer({ clip }: { clip: GsmPreview }) {
  const video = useRef<HTMLVideoElement>(null);
  const meter = useRef<ReturnType<typeof createPlayMeter> | null>(null);
  const { plays, count } = useWebsitePlays(true);
  useEffect(() => {
    meter.current = createPlayMeter(readSessionPlays(window.sessionStorage));
    const current = video.current;
    document.querySelectorAll("video").forEach((other) => { if (other !== current) other.pause(); });
    // The viewer is an explicit tap, not unsolicited autoplay. Restart after mount cleanup too.
    if (current) {
      current.muted = true;
      current.play().catch(() => { /* native controls remain available if the browser blocks playback */ });
    }
    const visibility = () => { if (document.visibilityState !== "visible") current?.pause(); };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      current?.pause();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [clip.id]);
  return (
    <>
      <video ref={video} src={clip.videoUrl} poster={clip.posterUrl} controls autoPlay muted playsInline preload="none"
        aria-label={clip.title} data-testid="viewer-video"
        className="mx-auto aspect-[9/16] w-full max-w-[320px] rounded-xl bg-black object-contain"
        style={{ width: "min(100%, calc((100svh - 10rem) * 9 / 16))" }}
        onTimeUpdate={(event) => {
          const v = event.currentTarget;
          const box = v.getBoundingClientRect();
          const visible = document.visibilityState === "visible" && box.top >= 0 && box.bottom <= window.innerHeight;
          if (meter.current?.add(clip.id, v.currentTime, visible && !v.paused)) {
            writeSessionPlays(window.sessionStorage, meter.current.counted());
            count(clip.id);
          }
        }} />
      <p className="text-center text-xs text-primary-foreground/70">
        {clip.hasSound ? "Starts muted · sound and fullscreen in the player" : "Silent clip · fullscreen in the player"}
        {plays && <span> · {new Intl.NumberFormat("en-GB").format(plays[clip.id])} website plays</span>}
      </p>
      {clip.originalUrl && <a href={clip.originalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center text-sm text-accent underline underline-offset-4">Original lesson on TikTok</a>}
    </>
  );
}

/** Only available verified selections render; absent originals leave no fake tiles or buttons. */
export function GsmVideoGrid() {
  const [selected, setSelected] = useState<GsmPreview | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  return (
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
      <div className="mx-auto grid max-w-[520px] grid-cols-2 gap-3 sm:gap-4" data-testid="gsm-video-grid">
        {availableGsmVideos().map((clip) => (
          <button key={clip.id} type="button" aria-label={`Play ${clip.title}`} onClick={(event) => { opener.current = event.currentTarget; setSelected(clip); }}
            className="group min-w-0 text-left outline-hidden focus-visible:ring-3 focus-visible:ring-accent">
            <span className="relative block aspect-square overflow-hidden rounded-2xl border border-accent/50 bg-primary-foreground/5">
              <img src={clip.posterUrl} alt="" width={360} height={640} loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-primary/90 text-accent ring-1 ring-accent"><Play className="h-5 w-5 fill-current" aria-hidden="true" /></span>
            </span>
            <span className="mt-2 block text-sm font-semibold leading-snug">{clip.title}</span>
          </button>
        ))}
      </div>
      {selected && (
        <DialogPortal>
          <DialogOverlay className="z-[200]" />
          <DialogPrimitive.Content aria-describedby="gsm-viewer-description" onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
            className="fixed left-1/2 top-1/2 z-[201] grid max-h-[100svh] w-[calc(100%_-_1rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-2 overflow-y-auto rounded-2xl border border-accent/50 bg-primary px-3 pb-3 pt-2 text-primary-foreground shadow-xl">
            <div className="flex min-h-11 items-center justify-between gap-2">
              <DialogTitle className="text-sm leading-snug">{selected.title}</DialogTitle>
              <DialogPrimitive.Close aria-label="Close video" className="grid h-11 w-11 shrink-0 place-items-center rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-accent"><X className="h-5 w-5" /></DialogPrimitive.Close>
            </div>
            <DialogDescription id="gsm-viewer-description" className="sr-only">GSM hosted video. Use the player controls for playback, sound and fullscreen. Escape closes the viewer.</DialogDescription>
            <HostedViewer key={selected.id} clip={selected} />
          </DialogPrimitive.Content>
        </DialogPortal>
      )}
    </Dialog>
  );
}