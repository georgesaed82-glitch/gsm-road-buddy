import { useEffect, useRef, useState } from "react";
import { COUNT_UP_MS, countUpStart, countUpValue, followerMilestones, type TotalFollowers } from "@/lib/social-cards";

const exact = new Intl.NumberFormat("en-GB");

/**
 * Odometer-style "Total followers": Instagram followers plus TikTok followers. The first time it scrolls into
 * view on a page visit it counts up once, from 1,000 through each 5,000 step to the real total (never down, and
 * not at all for visitors who prefer reduced motion). After that it rests on the real total and changes only
 * when the underlying figures are refreshed. It never ticks by itself.
 */
export function TotalFollowersCounter({ total }: { total: TotalFollowers }) {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef(total.total);
  const [phase, setPhase] = useState<"waiting" | "running" | "done">("done");
  const [shown, setShown] = useState(total.total);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    target.current = total.total;
    setShown((current) => (phaseRef.current === "done" ? total.total : current));
  }, [total.total]);

  useEffect(() => {
    const node = box.current;
    if (!node || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    // Hold the starting figure until the counter is seen, so the first thing a visitor watches is the climb.
    setPhase("waiting");
    setShown(countUpStart(target.current));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      setPhase("running");
      const started = performance.now();
      const step = (time: number) => {
        const progress = Math.min(1, (time - started) / COUNT_UP_MS);
        setShown(countUpValue(progress, target.current));
        if (progress < 1) frame = requestAnimationFrame(step);
        else setPhase("done");
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setPhase("done");
      setShown(target.current);
    };
  }, []);

  const milestones = followerMilestones(total.total);
  // Keep the final number of digits throughout, so the wheels do not jump sideways while counting up.
  const digits = String(shown).padStart(String(total.total).length, "0");
  const cells = digits.split("").flatMap((digit, index) => {
    const fromEnd = digits.length - index;
    return fromEnd % 3 === 0 && index > 0 ? [",", digit] : [digit];
  });

  return (
    <div ref={box} data-testid="total-followers" data-total={total.total} data-approximate={total.approximate} data-phase={phase} data-shown={shown}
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
      {milestones.length > 0 && (
        <ol aria-hidden="true" className="mt-2 flex flex-wrap justify-center gap-1" data-testid="total-followers-milestones">
          {milestones.map((step) => (
            <li key={step} data-passed={shown >= step}
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ring-1 transition-colors duration-300 ${shown >= step ? "bg-accent text-accent-foreground ring-accent" : "text-primary-foreground/50 ring-primary-foreground/25"}`}>
              {exact.format(step)}
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-[11px] leading-snug text-primary-foreground/75" data-testid="total-followers-note">
        Instagram {exact.format(total.instagram)} + TikTok {exact.format(total.tiktok)}. A combined count across both accounts, not unique people{total.approximate ? "; approximate, as it includes a rounded owner-reported figure" : ""}.
      </p>
    </div>
  );
}
