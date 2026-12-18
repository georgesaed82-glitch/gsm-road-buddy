import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { Button } from "@/components/ui/button";
import gsmLogo from "@/assets/gsm-logo.jpeg.asset.json";
import type { InstagramReel } from "@/lib/instagram-reels";

type Props = { reels: InstagramReel[]; profileUrl: string; handle: string };

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One swipeable row of GSM's own portrait Reels. No video is requested until the visitor
 * chooses to load; then only the active card plays (muted, looping) while it is on screen.
 */
export function InstagramReelRow({ reels, profileUrl, handle }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(0);
  const [wantPlay, setWantPlay] = useState(false);
  const [muted, setMuted] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const videos = useRef(new Map<string, HTMLVideoElement>());
  const frame = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setOnScreen(entries.some((e) => e.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    const visibility = () => setPageVisible(document.visibilityState === "visible");
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", visibility); cancelAnimationFrame(frame.current); };
  }, []);

  // Exactly one clip plays: the active one, and only while visible and not paused by the visitor.
  useEffect(() => {
    const shouldPlay = loaded && wantPlay && onScreen && pageVisible;
    reels.forEach((reel, i) => {
      const v = videos.current.get(reel.id);
      if (!v) return;
      v.muted = muted;
      if (i === active && shouldPlay) {
        v.play().catch((err: unknown) => {
          if (!(err instanceof DOMException) || err.name !== "NotAllowedError") return;
          // Autoplay refused: fall back to muted, then to a tap-to-play button.
          if (!v.muted) setMuted(true); else setWantPlay(false);
        });
      } else {
        v.pause();
      }
    });
  }, [reels, loaded, active, wantPlay, onScreen, pageVisible, muted]);

  const goTo = useCallback((index: number) => {
    const ul = list.current;
    const target = ul?.querySelectorAll<HTMLElement>("[data-reel]")[index];
    if (!ul || !target) return;
    // Scrolling to the card itself keeps the browser's snap position and ours in agreement.
    target.scrollIntoView({ inline: "start", block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  function onScroll() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const ul = list.current;
      if (!ul) return;
      let best = 0;
      let distance = Infinity;
      const cards = ul.querySelectorAll<HTMLElement>("[data-reel]");
      const inset = cards[0]?.offsetLeft ?? 0;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft - inset - ul.scrollLeft);
        if (d < distance) { distance = d; best = i; }
      });
      setActive(best);
    });
  }

  function onCard(index: number) {
    if (!loaded) { setLoaded(true); setWantPlay(true); goTo(index); return; }
    if (index !== active) { goTo(index); setWantPlay(true); return; }
    setWantPlay((p) => !p);
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    goTo(Math.min(reels.length - 1, Math.max(0, active + (e.key === "ArrowRight" ? 1 : -1))));
  }

  function toggleSound() {
    const next = !muted;
    const activeId = reels[active]?.id;
    const v = activeId ? videos.current.get(activeId) : undefined;
    if (v) v.muted = next;
    setMuted(next);
  }

  const current = reels[active];
  const playing = loaded && wantPlay;

  return (
    <div ref={root} onKeyDown={onKey} className="mx-auto w-full max-w-[540px] overflow-hidden rounded-3xl border-2 border-accent/50 bg-card text-foreground shadow-xl" data-testid="instagram-reel-row">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4">
        <img src={gsmLogo.url} width={853} height={861} loading="lazy" alt="GSM Driving School" className="h-14 w-14 rounded-full object-contain ring-2 ring-accent" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-primary">{handle}</p>
          <p className="truncate text-sm text-muted-foreground">George’s School of Motoring</p>
        </div>
        <InstagramBrandIcon className="h-8 w-8 shrink-0" />
      </div>

      <div role="region" aria-roledescription="carousel" aria-label="GSM Instagram Reels" tabIndex={0} className="outline-hidden focus-visible:ring-3 focus-visible:ring-ring">
        <ul ref={list} onScroll={onScroll} className="gsm-reel-scroller relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1 scroll-pl-4">
          {reels.map((reel, i) => {
            const isActive = i === active;
            const isPlaying = isActive && playing;
            return (
              <li key={reel.id} data-reel data-active={isActive} data-playing={isPlaying} aria-label={`Reel ${i + 1} of ${reels.length}: ${reel.title}`} className="min-w-0 shrink-0 basis-[42%] snap-start snap-always">
                <div className={`relative aspect-[9/16] overflow-hidden rounded-2xl bg-primary ring-2 transition-shadow ${isActive ? "ring-accent" : "ring-transparent"}`}>
                  {loaded ? (
                    <video
                      ref={(el) => { if (el) videos.current.set(reel.id, el); else videos.current.delete(reel.id); }}
                      src={reel.videoUrl}
                      {...(reel.posterUrl ? { poster: reel.posterUrl } : {})}
                      muted loop playsInline preload="metadata"
                      className="h-full w-full object-contain"
                      aria-label={reel.title}
                    />
                  ) : reel.posterUrl?.startsWith("/") ? (
                    <img src={reel.posterUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                  ) : (
                    <div aria-hidden="true" className="flex h-full w-full items-center justify-center p-3 text-center text-sm font-semibold text-primary-foreground">{reel.title}</div>
                  )}
                  <button type="button" onClick={() => onCard(i)} aria-label={`${isPlaying ? "Pause" : "Play"} ${reel.title}`} aria-pressed={isPlaying} className="absolute inset-0 flex items-center justify-center outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring">
                    {!isPlaying && <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/80 text-primary-foreground shadow-lg"><Play className="h-6 w-6 translate-x-0.5" /></span>}
                  </button>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">{reel.title}</p>
                {reel.permalink && <a href={reel.permalink} target="_blank" rel="noopener noreferrer" aria-label={`View on Instagram: ${reel.title}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4">View on Instagram</a>}
              </li>
            );
          })}
          <li className="min-w-0 shrink-0 basis-[42%] snap-start">
            <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="flex aspect-[9/16] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-accent/60 p-3 text-center text-sm font-semibold text-primary">
              <InstagramBrandIcon className="h-8 w-8" /> More Reels on Instagram
            </a>
          </li>
          <li aria-hidden="true" className="shrink-0 basis-[10%]" />
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        {!loaded ? (
          <Button type="button" className="min-h-12 w-full whitespace-normal rounded-xl" onClick={() => { setLoaded(true); setWantPlay(!prefersReducedMotion()); }}>
            <Play className="h-4 w-4" /> Load &amp; play Reels
          </Button>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="icon" className="hidden h-11 w-11 rounded-full sm:inline-flex" aria-label="Previous Reel" disabled={active === 0} onClick={() => goTo(active - 1)}><ChevronLeft className="h-5 w-5" /></Button>
              <Button type="button" variant="outline" size="icon" className="hidden h-11 w-11 rounded-full sm:inline-flex" aria-label="Next Reel" disabled={active >= reels.length - 1} onClick={() => goTo(active + 1)}><ChevronRight className="h-5 w-5" /></Button>
              <Button type="button" variant="outline" className="min-h-11 rounded-full" onClick={() => setWantPlay((p) => !p)}>
                {playing ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Play</>}
              </Button>
            </div>
            <Button type="button" variant="outline" className="min-h-11 rounded-full" aria-pressed={!muted} onClick={toggleSound}>
              {muted ? <><VolumeX className="h-4 w-4" /> Sound off</> : <><Volume2 className="h-4 w-4" /> Sound on</>}
            </Button>
          </>
        )}
      </div>
      <p role="status" className="px-4 pt-2 text-center text-sm text-muted-foreground">
        {!loaded ? "Videos load only when you choose. Swipe to browse." : current ? `Reel ${active + 1} of ${reels.length}: ${current.title}${playing ? "" : " (paused, tap to play)"}` : ""}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 border-t border-border p-4">
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4"><ExternalLink className="h-4 w-4" /> Open Instagram</a>
      </div>
    </div>
  );
}
