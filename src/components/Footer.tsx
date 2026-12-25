import { Link } from "@tanstack/react-router";
import {
  Car,
  CreditCard,
  Star,
  MessageSquare,
  Newspaper,
  HelpCircle,
  CirclePlay,
  Bot,
} from "lucide-react";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { FacebookBrandIcon } from "@/components/FacebookBrandIcon";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { DVSADisclaimer } from "@/components/DVSADisclaimer";
import { useIsNativeApp } from "@/lib/isNativeApp";
import { BLOG_ENABLED } from "@/lib/featureFlags";
import { resolveInstagramUrl } from "@/lib/instagram";
import { resolveTiktokUrl } from "@/lib/tiktok";
import { TikTokIcon } from "@/components/TikTokIcon";
import { ANALYTICS_PREFERENCES_EVENT } from "@/lib/google-analytics";
import gsmLogo from "@/assets/gsm-purple-badge.png.asset.json";

const ALL_FOOTER_LINKS = [
  { to: "/services", label: "Explore Services", icon: Car },
  { to: "/pricing", label: "Pricing", icon: CreditCard },
  { to: "/reviews", label: "Reviews", icon: Star },
  { to: "/contact", label: "Contact", icon: MessageSquare },
  { to: "/blog", label: "Blogs", icon: Newspaper },
  { to: "/faq", label: "FAQ", icon: HelpCircle },
  { to: "/connect", label: "AI Assistant", icon: Bot },
  { to: "/youtube", label: "Driving videos", icon: CirclePlay },
];
const FOOTER_LINKS = ALL_FOOTER_LINKS.filter((l) => BLOG_ENABLED || l.to !== "/blog");

export function Footer() {
  const { business, social: rawSocial, footer } = useSiteSettings();
  const isNative = useIsNativeApp();
  const social = { ...rawSocial, instagram: resolveInstagramUrl(rawSocial.instagram), tiktok: resolveTiktokUrl(rawSocial.tiktok) };

  return (
    <footer className="border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Top: logo */}
        <div className="flex flex-col items-center gap-2 text-center">
          <Link to="/" aria-label="GSM Driving School — Home" className="inline-block">
            <img src={gsmLogo.url} alt="GSM Driving School — Est. 2005 circular badge" width={512} height={512} loading="lazy" className="mx-auto mb-2 h-16 w-16 rounded-full object-contain" />
            <span className="block font-display text-lg font-extrabold uppercase tracking-wide text-primary-foreground [text-shadow:0_1px_0_rgba(0,0,0,0.25),0_2px_0_rgba(0,0,0,0.2),0_4px_8px_rgba(0,0,0,0.4)]">
              GSM Driving School
            </span>
            <span className="mx-auto mt-1 block h-0.5 w-14 rounded-full bg-destructive shadow-[0_2px_0_rgba(0,0,0,0.3)]" />
            <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-primary-foreground [text-shadow:0_2px_0_rgba(0,0,0,0.3),0_4px_8px_rgba(0,0,0,0.35)]">
              George's School of Motoring · Established 2005
            </span>
          </Link>
          <div className="flex items-center justify-center gap-3 pt-1">
            {[
              { href: social.instagram, label: "Follow GSM Driving School on Instagram", icon: <InstagramBrandIcon className="h-5 w-5 text-[#E1306C]" /> },
              { href: social.tiktok, label: "Follow GSM Driving School on TikTok", icon: <TikTokIcon className="h-5 w-5 text-tiktok" /> },
              { href: social.facebook || "https://www.facebook.com/share/1HySrwY5AA/?mibextid=wwXIfr", label: "GSM Driving School on Facebook", icon: <FacebookBrandIcon className="h-5 w-5 text-[#1877F2]" /> },
            ]
              .filter((s) => s.href)
              .map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-card shadow-[0_3px_0_0_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  {s.icon}
                </a>
              ))}
          </div>
        </div>


        {/* Bottom: copyright + privacy choices + disclaimer */}
        <p className="mt-3 text-center text-[10px] opacity-70">© {new Date().getFullYear()} George's School of Motoring · Established 2005. All rights reserved.</p>
        <div className="mt-2 flex min-h-11 items-center justify-center gap-4 text-[11px]">
          <Link to="/legal/analytics" className="py-2 underline underline-offset-4 opacity-80 hover:opacity-100">
            Analytics privacy
          </Link>
          <button
            type="button"
            className="min-h-11 px-1 underline underline-offset-4 opacity-80 hover:opacity-100"
            onClick={() => window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT))}
          >
            Analytics choices
          </button>
        </div>
        {/* Theory disclaimer only in the native learning app, not the public website. */}
        {isNative ? (
          <div className="mt-4 border-t border-primary-foreground/10 pt-4">
            <DVSADisclaimer variant="footer" />
          </div>
        ) : null}
      </div>
    </footer>
  );
}
