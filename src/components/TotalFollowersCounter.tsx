import { useEffect, useRef, useState } from "react";
import type { TotalFollowers } from "@/lib/social-cards";

const exact = new Intl.NumberFormat("en-GB");

/**
 * Odometer-style "Total followers": Instagram followers plus TikTok followers. It may count up once when it
 * first scrolls into view (not for visitors who prefer reduced motion), then rests on the real total and
 * changes only when the underlying figures are refreshed. It never ticks by itself.
 */
export function TotalFollowersCounter({ total }: { total: TotalFollowers }) {
  const box = useRef<HTMLDivElement>(null);
  const phase = useRef<"waiting" | "running" | "done">("waiting");
  const target = useRef(total.total);
  const [shown, setShown] = useState(total.total);

  useEffect(() => {
    target.current = total.total;
    if (phase.current !== "running") setShown(total.total);
  }, [total.total]);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || phase.current !== "waiting") return;
      observer.disconnect();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { phase.current = "done"; return; }
      phase.current = "running";
      const started = performance.now();
      const step = (time: number) => {
        const progress = Math.min(1, (time - started) / 1400);
        setShown(Math.round(target.current * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(step);
        else phase.current = "done";
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  // Keep the final number of digits throughout, so the wheels do not jump sideways while counting up.
  const digits = String(shown).padStart(String(total.total).length, "0");
  const cells = digits.split("").flatMap((digit, index) => {
    const fromEnd = digits.length - index;
    return fromEnd % 3 === 0 && index > 0 ? [",", digit] : [digit];
  });

  return (
    <div ref={box} data-testid="total-followers" data-total={total.total} data-approximate={total.approximate}
      className="mx-auto mt-4 max-w-[420px] rounded-2xl border border-accent/50 bg-[var(--brand-dark)] px-3 py-3 text-center shadow-md">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground" data-testid="total-followers-label">Total followers</p>
      <p className="sr-only">{total.approximate ? "About " : ""}{exact.format(total.total)}: Instagram and TikTok followers added together.</p>
      <div aria-hidden="true" className="mt-2 flex items-end justify-center gap-1" data-testid="total-followers-digits">
        {total.approximate && <span className="mr-0.5 self-center font-display text-xl font-bold text-primary-foreground/80">≈</span>}
        {cells.map((cell, index) => cell === "," ? (
          <span key={index} className="pb-0.5 font-display text-xl font-bold text-primary-foreground/80">,</span>
        ) : (
          <span key={index} className="relative grid h-11 w-8 place-items-center overflow-hidden rounded-md bg-primary-foreground font-display text-2xl font-bold tabular-nums text-primary shadow-[inset_0_-6px_8px_-6px_rgba(0,0,0,0.35),inset_0_6px_8px_-6px_rgba(0,0,0,0.25)] after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-primary/25">
            {cell}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-primary-foreground/75" data-testid="total-followers-note">
        Instagram {exact.format(total.instagram)} + TikTok {exact.format(total.tiktok)}. A combined count across both accounts, not unique people{total.approximate ? "; approximate, as it includes a rounded owner-reported figure" : ""}.
      </p>
    </div>
  );
}
