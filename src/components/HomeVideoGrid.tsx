import { useEffect, useRef, useState } from "react";
import { AwaitedTile, PlayerActions, TikTokFrame, VideoPoster, useEscapeToStop } from "@/components/GsmVideoGrid";
import { useTikTokVideoStats } from "@/hooks/useSocialFollowers";
import { GSM_VERIFIED_VIDEO_SNAPSHOT, type GsmVideo } from "@/lib/gsm-videos";
import { selectHomeVideoSlots } from "@/lib/home-videos";

/**
 * Home's three videos, all visible at once in one compact three-column row (no sideways scrolling).
 * The tiles are small, so a tapped TikTok original plays in a comfortably sized player directly under the row;
 * only one thing plays at a time, and the player closes when it scrolls out of view.
 */
export function HomeVideoGrid() {
  const stats = useTikTokVideoStats();
  const slots = selectHomeVideoSlots(stats && Date.parse(stats.checkedAt) >= Date.parse(GSM_VERIFIED_VIDEO_SNAPSHOT.checkedAt) ? stats.views : undefined);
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
        {slots.map((slot, index) => (
          <li key={slot.key} className="min-w-0" data-slot={slot.key} data-position={index + 1}>
            {slot.kind === "video" ? (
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
