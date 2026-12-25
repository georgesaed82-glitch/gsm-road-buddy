import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Car,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smile,
  Target,
} from "lucide-react";
import { GsmTikTokShowcase } from "@/components/GsmTikTokShowcase";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { trackContactClick } from "@/lib/trackContactClick";
import { InstagramBrandIcon } from "@/components/InstagramBrandIcon";
import { TikTokIcon } from "@/components/TikTokIcon";
import { resolveInstagramUrl } from "@/lib/instagram";
import { resolveTiktokUrl } from "@/lib/tiktok";
import { videosWhatsAppHref } from "@/lib/videos-enquiry";

const URL = "https://www.gsmdrivingschool.com/youtube";
const TITLE = "Free Driving Videos | GSM Driving School, West London";
const DESC =
  "Watch free driving tips from GSM Driving School on TikTok (@gsm.drivingschool) and Instagram — parking, junctions, roundabouts and observation. Then book patient one-to-one lessons in Notting Hill, Kensington and West London.";

export const Route = createFileRoute("/youtube")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: VideosPage,
});

const TOPICS = [
  { title: "Parking", body: "Bay parking, parallel parking and pulling up on the left, step by step." },
  { title: "Junctions & traffic lights", body: "Approach, positioning and when it is safe to go." },
  { title: "Roundabouts", body: "Lanes, signals and reading traffic on busy London roundabouts." },
  { title: "Observation", body: "Mirrors, blind spots and planning ahead like a confident driver." },
];

const LESSONS = [
  { icon: Car, title: "Automatic lessons with George", body: "One-to-one automatic tuition from GSM's founder." },
  { icon: Target, title: "Manual lessons with the team", body: "Patient manual instructors who know West London roads." },
  { icon: RefreshCw, title: "Refresher lessons", body: "Rebuild confidence after a break or in a new area." },
  { icon: Smile, title: "Nervous beginners", body: "Calm, quiet first lessons at your own pace." },
  { icon: ShieldCheck, title: "Test preparation", body: "Mock tests and test-route practice before the big day." },
];

const AREAS: { label: string; postcode: string; slug?: string }[] = [
  { label: "High Street Kensington", postcode: "W8", slug: "kensington" },
  { label: "Notting Hill", postcode: "W11", slug: "notting-hill" },
  { label: "North Kensington", postcode: "W10", slug: "north-kensington" },
  { label: "Shepherd's Bush", postcode: "W12", slug: "shepherds-bush" },
  { label: "Holland Park / Brook Green", postcode: "W14", slug: "holland-park" },
  { label: "Bayswater / Paddington", postcode: "W2", slug: "bayswater" },
];

function VideosPage() {
  const { business, social } = useSiteSettings();
  const instagram = resolveInstagramUrl(social.instagram);
  const tiktok = resolveTiktokUrl(social.tiktok);
  const wa = videosWhatsAppHref(business.phone_intl);

  return (
    <div className="bg-background">
      {/* Profile showcases stay vertically stacked at every width. */}
      <GsmTikTokShowcase headingLevel="h1" />
      <GsmTikTokShowcase platform="instagram" />

      {/* Intro */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="h-px w-8 bg-accent" /> GSM driving videos
          </p>
          <h2 className="mt-4 text-balance font-display text-3xl font-medium leading-[1.05] text-primary sm:text-4xl">
            Enjoyed the videos? <span className="italic text-accent">Watch. Learn.</span> Drive with confidence.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Free driving tips from George and the GSM team — then, when you're ready, patient
            one-to-one practical lessons around Notting Hill, Kensington and West London.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" variant="outline" className="h-12 rounded-2xl border-2 border-primary/30 bg-card px-5 text-base font-bold text-foreground btn-3d sm:w-60">
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2">
                <InstagramBrandIcon className="h-5 w-5" /> Follow on Instagram
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-2xl border-2 border-primary/30 bg-card px-5 text-base font-bold text-foreground btn-3d sm:w-60">
              <a href={tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2">
                <TikTokIcon className="h-5 w-5" /> Follow on TikTok
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Topics */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-medium text-primary">What the videos cover</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {TOPICS.map((t) => (
            <div key={t.title} className="rounded-2xl border-2 border-primary/25 bg-card p-5 shadow-[0_6px_0_0_var(--color-primary),0_14px_24px_-10px_rgba(19,56,46,0.45)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_0_0_var(--color-primary),0_20px_30px_-12px_rgba(19,56,46,0.5)]">
              <h3 className="flex items-center gap-2 font-semibold text-foreground">
                <CheckCircle2 className="h-5 w-5 text-accent" /> {t.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          New videos are posted on GSM&apos;s{" "}
          <a href={instagram} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4 hover:text-accent">
            Instagram
          </a>{" "}
          and{" "}
          <a href={tiktok} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4 hover:text-accent">
            TikTok
          </a>
          . Use the profile links above to browse the latest posts.
        </p>
      </section>

      {/* Lessons */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-medium text-primary">Ready to practise on the road?</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Videos help — but nothing replaces patient one-to-one time behind the wheel.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LESSONS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border-2 border-primary/25 bg-background p-5 shadow-[0_6px_0_0_var(--color-primary),0_14px_24px_-10px_rgba(19,56,46,0.45)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_0_0_var(--color-primary),0_20px_30px_-12px_rgba(19,56,46,0.5)]">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link to="/pricing" className="font-medium text-primary underline underline-offset-4 hover:text-accent">
              See prices &amp; packages
            </Link>
            <Link to="/services" className="font-medium text-primary underline underline-offset-4 hover:text-accent">
              Practical lessons
            </Link>
            <Link to="/areas" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4 hover:text-accent">
              Browse all lesson areas
            </Link>
          </div>
        </div>
      </section>

      {/* Enquire */}
      <section className="border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border-2 border-accent/60 bg-primary p-6 shadow-[0_10px_0_0_var(--color-accent),0_24px_40px_-12px_rgba(0,0,0,0.55)] sm:p-8">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Ask about lessons</h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/85">
            WhatsApp opens a ready-made message for you to check and send — it asks for your
            postcode, automatic/manual/refresher, experience and availability.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Button asChild size="lg" className="h-10 rounded-xl shadow-[0_5px_0_0_rgba(0,0,0,0.35)] active:translate-y-1 active:shadow-none text-sm font-bold bg-accent text-accent-foreground hover:bg-accent/90">
              <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => trackContactClick("whatsapp", "Videos page")} data-track-location="videos_page" className="inline-flex items-center justify-center gap-2">
                <WhatsAppIcon className="h-5 w-5" /> WhatsApp
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-10 rounded-xl border-2 shadow-[0_5px_0_0_rgba(0,0,0,0.35)] active:translate-y-1 active:shadow-none text-sm font-bold border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <a href={`tel:+${business.phone_intl}`} onClick={() => trackContactClick("phone", "Videos page")} data-track-location="videos_page" className="inline-flex items-center justify-center gap-2">
                <Phone className="h-5 w-5" /> Call {business.phone}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-10 rounded-xl border-2 shadow-[0_5px_0_0_rgba(0,0,0,0.35)] active:translate-y-1 active:shadow-none text-sm font-bold border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <a href={`mailto:${business.email}`} className="inline-flex min-w-0 items-center justify-center gap-2">
                <Mail className="h-5 w-5 shrink-0" /> Email us
              </a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-primary-foreground/75">
            Please give at least 48 hours' notice to cancel or reschedule a lesson.
          </p>
          <p className="mt-8 font-display text-xl italic text-accent">
            Keep learning, build your confidence, and drive safely.
          </p>
          </div>
        </div>
      </section>
    </div>
  );
}
