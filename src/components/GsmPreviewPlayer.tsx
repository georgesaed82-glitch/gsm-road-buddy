import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { GsmPreview } from "@/lib/gsm-previews";
import { useWebsitePlays } from "@/hooks/useWebsitePlays";
import { createPlayMeter, readSessionPlays, writeSessionPlays } from "@/lib/website-plays";

const playsFormatter = new Intl.NumberFormat("en-GB");
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const controlBtn = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary-foreground/30 text-primary-foreground outline-hidden transition-colors hover:bg-primary-foreground/10 focus-visible:ring-3 focus-visible:ring-accent disabled:opacity-40";

function PlaysLine({ count, className = "" }: { count: number | undefined; className?: string }) {
  if (count === undefined) return null;
  return <span className={className} data-testid="website-plays">{playsFormatter.format(count)} website {count === 1 ? "play" : "plays"}</span>;
}

/**
 * GSM's free previews, hosted by this site: one 9:16 clip plays at a time, muted until the visitor
 * turns sound on. Every control sits outside the picture so teaching graphics and captions stay clear.
 * No media is requested until a clip actually plays.
 * With one clip it is a single centred card: no arrows, counters, slide indicators or thumbnails.
 * `intro` is the heading block; it sits above the picture on phones and beside it on wider screens.
 */
export function GsmPreviewPlayer({ clips, intro, centred = false }: { clips: GsmPreview[]; intro?: ReactNode; centred?: boolean }) {
  const [active, setActive] = useState(0);
  const [wantPlay, setWantPlay] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const videos = useRef(new Map<string, HTMLVideoElement>());
  const frame = useRef(0);
  const target = useRef<{ index: number; timer: number } | null>(null);
  const live = useRef({ active: 0, wantPlay: false, muted: true, visible: false });
  const meter = useRef<ReturnType<typeof createPlayMeter> | null>(null);
  const { plays, count: countPlay } = useWebsitePlays(onScreen && pageVisible);
  live.current = { active, wantPlay, muted, visible: onScreen && pageVisible };

  useEffect(() => {
    meter.current = createPlayMeter(readSessionPlays(window.sessionStorage));
    videos.current.forEach((v) => { v.defaultMuted = true; v.muted = true; });
    // Decided after mount: visitors who prefer reduced motion start with a still poster and the same controls.
    setWantPlay(!reducedMotion());
    const el = stage.current;
    const header = document.querySelector("header");
    let io: IntersectionObserver | null = null;
    const observe = () => {
      io?.disconnect();
      const height = header?.getBoundingClientRect().height ?? 0;
      io = new IntersectionObserver((entries) => setOnScreen(entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5)), {
        threshold: [0, 0.5], rootMargin: `-${Math.ceil(height)}px 0px 0px 0px`,
      });
      if (el) io.observe(el);
    };
    observe();
    const headerResize = new ResizeObserver(observe);
    if (header) headerResize.observe(header);
    const visibility = () => setPageVisible(document.visibilityState === "visible");
    const fullscreen = () => videos.current.forEach((v) => { v.controls = document.fullscreenElement === v; });
    visibility();
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      io?.disconnect();
      headerResize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("fullscreenchange", fullscreen);
      cancelAnimationFrame(frame.current);
      if (target.current) window.clearTimeout(target.current.timer);
    };
  }, []);

  /** Starts a clip. Called directly inside tap handlers so browsers that block autoplay still honour the tap. */
  const start = useCallback((v: HTMLVideoElement | undefined) => {
    if (!v) return;
    v.muted = live.current.muted;
    if (v.ended) v.currentTime = 0;
    v.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError" || v.muted) return;
      // Sound needs a tap on some phones: carry on silently rather than stall.
      v.muted = true;
      setMuted(true);
      v.play().catch(() => undefined);
    });
  }, []);

  // Exactly one clip runs: the active one, and only while on screen in a visible tab.
  useEffect(() => {
    clips.forEach((clip, i) => {
      const v = videos.current.get(clip.id);
      if (!v) return;
      if (i !== active) {
        v.pause();
        if (v.readyState > 0 && v.currentTime > 0) v.currentTime = 0;
      } else if (wantPlay && onScreen && pageVisible) {
        if (v.paused && !v.ended) start(v);
      } else if (document.fullscreenElement !== v) {
        v.pause();
      }
    });
  }, [clips, active, wantPlay, onScreen, pageVisible, start]);

  const activate = useCallback((index: number) => {
    if (index === live.current.active) return;
    setActive(index);
    setPlaying(false);
    setEnded(false);
    setProgress(0);
  }, []);

  const scrollToSlide = useCallback((index: number) => {
    const ul = list.current;
    const slide = ul?.querySelectorAll<HTMLElement>("[data-slide]")[index];
    const first = ul?.querySelector<HTMLElement>("[data-slide]");
    if (!ul || !slide || !first) return;
    if (target.current) window.clearTimeout(target.current.timer);
    // Ignore the in-between positions of this scroll so clips on the way are not started and stopped.
    target.current = { index, timer: window.setTimeout(() => { target.current = null; }, 900) };
    ul.scrollTo({ left: slide.offsetLeft - first.offsetLeft, behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);

  /** A deliberate choice of clip (thumbnail, arrows, tapping a neighbour). */
  function choose(index: number, play: boolean) {
    const clip = clips[index];
    if (!clip) return;
    activate(index);
    scrollToSlide(index);
    if (play) { setWantPlay(true); start(videos.current.get(clip.id)); }
  }

  function onScroll() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const ul = list.current;
      if (!ul) return;
      const box = ul.getBoundingClientRect();
      let best = 0;
      let most = -1;
      ul.querySelectorAll<HTMLElement>("[data-slide]").forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const shown = Math.min(r.right, box.right) - Math.max(r.left, box.left);
        if (shown > most + 1) { most = shown; best = i; }
      });
      if (target.current) {
        if (best === target.current.index) { window.clearTimeout(target.current.timer); target.current = null; }
        return;
      }
      activate(best);
    });
  }

  function toggle(index: number) {
    const clip = clips[index];
    const v = clip ? videos.current.get(clip.id) : undefined;
    if (!clip || !v) return;
    if (index !== active) { choose(index, true); return; }
    if (v.paused || v.ended) { setWantPlay(true); setEnded(false); start(v); }
    else { setWantPlay(false); v.pause(); }
  }

  function toggleSound() {
    const next = !muted;
    const clip = clips[active];
    const v = clip ? videos.current.get(clip.id) : undefined;
    live.current.muted = next;
    setMuted(next);
    if (!v) return;
    v.muted = next;
    if (!next && (v.paused || v.ended)) { setWantPlay(true); setEnded(false); start(v); }
  }

  function expand() {
    const clip = clips[active];
    const v = clip ? videos.current.get(clip.id) as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | undefined : undefined;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => undefined);
    else v.webkitEnterFullscreen?.();
  }

  function onTime(index: number, v: HTMLVideoElement, id: GsmPreview["id"]) {
    if (index !== live.current.active) return;
    if (v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
    const m = meter.current;
    if (m?.add(id, v.currentTime, live.current.visible && !v.paused)) {
      writeSessionPlays(window.sessionStorage, m.counted());
      countPlay(id);
    }
  }

  function onEnded(index: number) {
    if (index !== live.current.active) return;
    setProgress(1);
    const only = clips.length === 1 ? clips[0] : undefined;
    const onlyVideo = only ? videos.current.get(only.id) : undefined;
    // A single preview simply starts again; the play meter still counts it once per visit.
    if (onlyVideo && live.current.wantPlay && live.current.visible && !reducedMotion() && !document.fullscreenElement) {
      onlyVideo.currentTime = 0;
      start(onlyVideo);
      return;
    }
    // Continue to the next clip unless the visitor paused or prefers reduced motion.
    if (live.current.wantPlay && live.current.visible && !reducedMotion() && clips.length > 1 && !document.fullscreenElement) {
      const next = (index + 1) % clips.length;
      activate(next);
      scrollToSlide(next);
    } else {
      setEnded(true);
      setWantPlay(false);
    }
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    choose(Math.min(clips.length - 1, Math.max(0, active + (e.key === "ArrowRight" ? 1 : -1))), wantPlay);
  }

  const current = clips[active];
  if (!current) return null;
  const single = clips.length === 1;

  const slides = (
    <ul ref={list} {...(single ? {} : { onScroll })} className={single ? "flex" : "gsm-reel-scroller flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 scroll-px-4 sm:px-0 sm:scroll-px-0"}>
      {clips.map((clip, i) => {
        const isActive = i === active;
        const isPlaying = isActive && playing;
        return (
          <li key={clip.id} data-slide data-active={isActive} data-playing={isPlaying} {...(single ? {} : { "aria-label": `Preview ${i + 1} of ${clips.length}: ${clip.title}` })} className={single ? "w-full" : "w-[min(76vw,320px)] shrink-0 snap-start snap-always lg:w-[300px]"}>
            <div className={`relative aspect-[9/16] overflow-hidden rounded-2xl bg-black ring-2 transition-shadow ${isActive ? "ring-accent" : "ring-primary-foreground/15"}`}>
              <img src={clip.posterUrl} alt="" width={540} height={960} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
              <video
                ref={(el) => { if (el) videos.current.set(clip.id, el); else videos.current.delete(clip.id); }}
                src={clip.videoUrl}
                muted={muted}
                playsInline
                preload="none"
                aria-label={clip.title}
                className="absolute inset-0 h-full w-full object-contain"
                onPlaying={() => { if (i === live.current.active) { setPlaying(true); setEnded(false); } }}
                onPause={() => { if (i === live.current.active) setPlaying(false); }}
                onTimeUpdate={(e) => onTime(i, e.currentTarget, clip.id)}
                onEnded={() => onEnded(i)}
                onVolumeChange={(e) => { if (i === live.current.active && e.currentTarget.muted !== live.current.muted) { live.current.muted = e.currentTarget.muted; setMuted(e.currentTarget.muted); } }}
              />
              <button type="button" onClick={() => toggle(i)} aria-label={`${isPlaying ? "Pause" : "Play"} ${clip.title}`} className="absolute inset-0 flex items-center justify-center outline-hidden focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-accent">
                {!isPlaying && <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/85 text-primary-foreground shadow-lg ring-1 ring-accent/70">{isActive && ended ? <RotateCcw className="h-6 w-6" /> : <Play className="h-6 w-6 translate-x-0.5 fill-current" />}</span>}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );

  const progressBar = (
    <div className="mt-2 flex gap-1.5 sm:mt-3" aria-hidden="true" data-testid="preview-progress">
      {clips.map((clip, i) => (
        <span key={clip.id} className="h-1 flex-1 overflow-hidden rounded-full bg-primary-foreground/20">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${i < active ? 100 : i === active ? Math.round(progress * 100) : 0}%` }} />
        </span>
      ))}
    </div>
  );

  const playButton = (
    <button type="button" onClick={() => toggle(active)} data-testid="preview-play" className="inline-flex h-11 min-w-28 grow items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-accent-foreground outline-hidden transition-colors hover:bg-accent/90 focus-visible:ring-3 focus-visible:ring-primary-foreground sm:grow-0">
      {playing ? <><Pause className="h-4 w-4 fill-current" /> Pause</> : ended ? <><RotateCcw className="h-4 w-4" /> Replay</> : <><Play className="h-4 w-4 fill-current" /> Play</>}
    </button>
  );
  const soundButton = <button type="button" className={controlBtn} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={!muted} disabled={!current.hasSound} onClick={toggleSound} data-testid="preview-sound">{muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}</button>;
  const fullScreenButton = <button type="button" className={controlBtn} aria-label="Watch full screen" onClick={expand}><Maximize2 className="h-5 w-5" /></button>;
  const noAudioNote = !current.hasSound && <p className="mt-0.5 text-xs text-primary-foreground/60">This clip has no audio.</p>;

  if (single) {
    return (
      <div className={centred ? "mx-auto grid max-w-sm justify-items-center gap-3 text-center" : "grid gap-y-3 md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-[auto_auto] md:gap-x-12 md:gap-y-5"} data-testid="gsm-preview-player">
        {intro ? <div className={centred ? "min-w-0" : "min-w-0 md:col-start-2 md:row-start-1 md:self-end"}>{intro}</div> : null}
        <div ref={stage} className={`gsm-fit-player min-w-0 scroll-mt-(--gsm-anchor-offset) ${centred ? "" : "md:col-start-1 md:row-span-2 md:row-start-1"}`} style={centred ? { width: "clamp(120px, calc((100svh - var(--site-header-h, 12rem) - 8rem) * 9 / 16), 240px)" } : undefined} data-testid="preview-stage">
          {slides}
          {progressBar}
        </div>
        <div className={centred ? "mx-auto w-full max-w-[260px] min-w-0" : "mx-auto w-full max-w-[300px] min-w-0 md:col-start-2 md:row-start-2 md:mx-0 md:max-w-none md:self-start"} data-testid="preview-controls">
          {!intro && <p className="font-display text-lg font-bold leading-snug text-primary-foreground" data-testid="preview-title">{current.title}</p>}
          <div className="flex items-center gap-2">
            {playButton}
            {current.hasSound && soundButton}
            {fullScreenButton}
          </div>
          <p className="mt-2 text-center text-xs text-primary-foreground/70 sm:text-sm md:mt-3 md:text-left">
            {current.hasSound ? "Starts muted" : "Silent clip"}
            <PlaysLine count={plays?.[current.id]} className="before:mx-1.5 before:content-['·']" />
          </p>
          {!centred && noAudioNote}
          <p role="status" className="sr-only">{`${current.title}${playing ? ", playing" : ", paused"}`}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {intro ? <div className="mb-6">{intro}</div> : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-10" data-testid="gsm-preview-player">
        <div ref={stage} className="min-w-0">
          <div role="region" aria-roledescription="carousel" aria-label="Free GSM video previews" tabIndex={0} onKeyDown={onKey} className="-mx-4 outline-hidden focus-visible:ring-3 focus-visible:ring-accent sm:mx-0">
            {slides}
          </div>
          {progressBar}

          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-snug text-primary-foreground" data-testid="preview-title">{current.title}</p>
              <p className="mt-0.5 text-sm text-primary-foreground/70">
                Free preview {active + 1} of {clips.length}
                <PlaysLine count={plays?.[current.id]} className="before:mx-1.5 before:content-['·']" />
              </p>
              {noAudioNote}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {soundButton}
              {fullScreenButton}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button type="button" className={controlBtn} aria-label="Previous preview" disabled={active === 0} onClick={() => choose(active - 1, wantPlay)}><ChevronLeft className="h-5 w-5" /></button>
            {playButton}
            <button type="button" className={controlBtn} aria-label="Next preview" disabled={active >= clips.length - 1} onClick={() => choose(active + 1, wantPlay)}><ChevronRight className="h-5 w-5" /></button>
          </div>
          <p role="status" className="sr-only">{`Preview ${active + 1} of ${clips.length}: ${current.title}${playing ? ", playing" : ", paused"}`}</p>
        </div>

        <ul className="hidden content-start gap-3 lg:grid lg:grid-cols-2" aria-label="Choose a preview">
          {clips.map((clip, i) => (
            <li key={clip.id} className="min-w-0">
              <button type="button" onClick={() => choose(i, true)} aria-current={i === active ? "true" : undefined} aria-label={`Play ${clip.title}`} className={`grid w-full grid-cols-[84px_minmax(0,1fr)] items-center gap-3 rounded-2xl border p-2 text-left outline-hidden transition-colors focus-visible:ring-3 focus-visible:ring-accent ${i === active ? "border-accent bg-primary-foreground/10" : "border-primary-foreground/15 hover:bg-primary-foreground/5"}`}>
                <img src={clip.posterUrl} alt="" width={540} height={960} loading="lazy" decoding="async" className="aspect-[9/16] w-full rounded-lg bg-black object-cover" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">{i === active ? "Now showing" : `Preview ${i + 1}`}</span>
                  <span className="mt-1 block font-semibold leading-snug text-primary-foreground">{clip.title}</span>
                  <PlaysLine count={plays?.[clip.id]} className="mt-1 block text-xs text-primary-foreground/65" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
