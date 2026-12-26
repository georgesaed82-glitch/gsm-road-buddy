import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Home, Car, BookOpen, GraduationCap, Phone, CirclePlay, Mail, MessageCircle, ChevronRight, Star } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useIsNativeApp } from "@/lib/isNativeApp";

type Tab = {
  to: string;
  label: string;
  icon: typeof Home;
  /** `hash` is the homepage section in view, e.g. "videos" for /#videos. */
  match: (p: string, hash: string) => boolean;
};

const HOME: Tab = { to: "/", label: "Home", icon: Home, match: (p, hash) => p === "/" && hash !== "videos" };
const LESSONS: Tab = { to: "/services", label: "Lessons", icon: Car, match: (p) => p.startsWith("/services") };
const CONTACT: Tab = { to: "/contact", label: "Contact", icon: Phone, match: (p) => p.startsWith("/contact") };

/** Public website tabs: no theory practice or GSM Plus promotion. */
const REVIEWS: Tab = { to: "/reviews", label: "Reviews", icon: Star, match: (p) => p.startsWith("/reviews") };

const VIDEOS: Tab = { to: "/youtube", label: "Videos", icon: CirclePlay, match: (p, hash) => p.startsWith("/youtube") || (p === "/" && hash === "videos") };

const WEB_TABS: Tab[] = [HOME, LESSONS, REVIEWS, VIDEOS, CONTACT];
const pill = "btn-3d mx-0.5 flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-[11px] font-extrabold leading-none transition-all duration-200";

/** Native app keeps its existing tabs. */
const NATIVE_TABS: Tab[] = [
  HOME,
  LESSONS,
  { to: "/theory", label: "Theory", icon: BookOpen, match: (p) => p.startsWith("/theory") },
  { to: "/auth", label: "GSM Plus", icon: GraduationCap, match: (p) => p.startsWith("/auth") || p.startsWith("/gsm-plus") },
  CONTACT,
];

export function BottomTabBar({ placement = "bottom" }: { placement?: "bottom" | "top" }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const routeHash = useRouterState({ select: (s) => s.location.hash });
  // The server never sees the #section, so it is applied only once the page is running in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const hash = mounted ? routeHash : "";
  const isNative = useIsNativeApp();
  const tabs = isNative ? NATIVE_TABS : WEB_TABS;
  const top = placement === "top";

  return (
    <nav
      aria-label="Primary"
      style={
        top
          ? { boxShadow: "0 4px 0 0 #0b231c, 0 10px 18px -8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)" }
          : {
              paddingBottom: "max(env(safe-area-inset-bottom, 0px), 8px)",
              boxShadow: "0 -12px 30px -18px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
            }
      }
      className={
        top
          ? "mx-2 mb-2 rounded-2xl border border-primary-foreground/10 bg-[var(--brand-dark)] pb-1.5 sm:mx-4 lg:mx-auto lg:max-w-[1156px]"
          : "fixed inset-x-0 bottom-0 z-40 border-t border-primary-foreground/10 bg-[var(--brand-dark)]"
      }
    >
      <div data-web-tabs className="mx-auto flex max-w-3xl items-stretch justify-between px-2 pt-1.5 sm:px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname, hash);
          if (tab === CONTACT) return <ContactTab key="contact" active={active} />;
          // Reviews is a green button with a gold star; Videos carries the gold emphasis.
          if (tab === REVIEWS)
            return (
              <Link key="reviews" to="/reviews" aria-current={active ? "page" : undefined} aria-label="Reviews" data-tab="reviews"
                className={cn(pill, "bg-primary text-primary-foreground hover:bg-primary/90", active ? "border-accent" : "border-primary-foreground/30")}>
                <Star className="h-5 w-5 fill-accent text-accent" strokeWidth={2.5} />
                <span className="tracking-tight">Reviews</span>
              </Link>
            );
          if (tab === VIDEOS)
            return (
              <Link key="videos" to="/youtube" activeOptions={{ includeHash: true }} aria-current={active ? "page" : undefined} aria-label="Videos" data-tab="videos"
                className={cn(pill, "text-accent-foreground hover:bg-accent", active ? "border-primary-foreground/70 bg-accent" : "border-accent/70 bg-accent/90")}>
                <CirclePlay className="h-5 w-5" strokeWidth={2.5} />
                <span className="tracking-tight">Videos</span>
              </Link>
            );
          return (
            <Link
              key={tab.to}
              to={tab.to}
              // The router would otherwise mark Home as the current page on /#videos.
              activeOptions={{ includeHash: true }}
              aria-current={active ? "page" : undefined}
              aria-label={tab.label}
              className={cn(
                "group relative flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium leading-none transition-all duration-200 ease-out",
                active ? "text-accent" : "text-primary-foreground/80 hover:text-primary-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-4 top-0 h-0.5 rounded-full bg-accent transition-transform duration-200 ease-out",
                  active ? "scale-x-100" : "scale-x-0",
                )}
              />
              <Icon className={cn("h-5 w-5", active && "scale-110")} strokeWidth={active ? 2.5 : 2} />
              <span className="tracking-tight">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const quickBtn =
  "flex items-center gap-3 rounded-xl border-2 border-primary bg-card px-3 py-2.5 text-sm font-bold text-primary shadow-[0_3px_0_0_var(--primary)] active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--primary)]";

function ContactTab({ active }: { active: boolean }) {
  const { business } = useSiteSettings();
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Contact"
        className={cn(
          "group relative flex flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium leading-none transition-all duration-200 ease-out",
          active ? "text-accent" : "text-primary-foreground/80 hover:text-primary-foreground",
        )}
      >
        <Phone className={cn("h-5 w-5", active && "scale-110")} strokeWidth={active ? 2.5 : 2} />
        <span className="tracking-tight">Contact</span>
      </PopoverTrigger>
      <PopoverContent data-track-location="contact_tab_menu" align="end" className="z-[150] w-64 space-y-2 rounded-2xl border-2 border-primary bg-background p-3">
        <a href={`tel:+${business.phone_intl}`} className={quickBtn}>
          <Phone className="h-4 w-4" /> Call {business.phone}
        </a>
        <a href={`https://wa.me/${business.phone_intl}`} target="_blank" rel="noopener noreferrer" className={quickBtn}>
          <MessageCircle className="h-4 w-4" /> WhatsApp us
        </a>
        <a href={`mailto:${business.email}`} className={quickBtn}>
          <Mail className="h-4 w-4" /> Email us
        </a>
        <Link to="/contact" className="flex items-center justify-between px-1 pt-1 text-xs font-semibold text-muted-foreground hover:text-primary">
          All contact details <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </PopoverContent>
    </Popover>
  );
}
