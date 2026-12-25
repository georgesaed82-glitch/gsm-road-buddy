import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, Mail, MapPin, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { trackContactClick } from "@/lib/trackContactClick";
import { areas, areaEnquiryMessage, getArea, type AreaPage } from "@/data/areas";
import { LESSON_HOURS_TEXT, whatsappLink } from "@/lib/business";
import { listAreas } from "@/lib/local-content.functions";
import { getSiteRating, type SiteRatingValue } from "@/lib/cms.functions";

async function resolveArea(slug: string): Promise<AreaPage & { _rating: SiteRatingValue }> {
  const fallbackRating: SiteRatingValue = { rating: 5.0, review_count: 0, show: true };
  let ratingVal: SiteRatingValue = fallbackRating;
  try {
    ratingVal = await getSiteRating();
  } catch {
    /* fall back */
  }
  try {
    const rows = await listAreas();
    const enabled = rows.filter((r) => r.enabled);
    const staticArea = getArea(slug);
    const match = enabled.find((r) => r.slug === slug);
    // Pending (unconfirmed) areas always use static data so noindex is preserved.
    if (match && !staticArea?.pendingConfirmation) {
      return {
        slug: match.slug,
        area: match.area,
        postcode: match.postcode,
        nearbyPostcodes: match.nearby_postcodes,
        intro: match.intro,
        highlights: match.highlights,
        routes: match.routes_text,
        faqs: match.faqs,
        lastModified: staticArea?.lastModified,
        _rating: ratingVal,
      };
    }
  } catch {
    // fall through to static
  }
  const staticMatch = getArea(slug);
  if (!staticMatch) throw notFound();
  return { ...staticMatch, _rating: ratingVal };
}

export const Route = createFileRoute("/areas/$area")({
  loader: ({ params }) => {
    return resolveArea(params.area);
  },
  head: ({ loaderData }) => {
    const a = loaderData;
    if (!a) return { meta: [] };
    const isKen = a.slug === "kensington";
    const title = isKen
      ? "Driving Lessons in High Street Kensington (W8) | GSM Driving School"
      : `Driving Lessons ${a.area} (${a.postcode}) | GSM Driving School`;
    const description = isKen
      ? `Driving lessons in High Street Kensington (W8) since 2005. Patient driving instructor in Kensington — automatic lessons with George, manual with the GSM team, calm one-to-one tuition and an agreed High Street Kensington meeting point.`
      : (a.metaDescription ??
        `Driving lessons in ${a.area} (${a.postcode}) with GSM Driving School, established 2005. Patient, structured automatic and manual lessons for beginners and nervous learners, from an agreed meeting point.`);
    const url = `https://www.gsmdrivingschool.com/areas/${a.slug}`;
    return {
      meta: [
        ...(a.pendingConfirmation ? [{ name: "robots", content: "noindex, follow" }] : []),
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": `${url}#service`,
            name: `Driving lessons in ${a.area} (${a.postcode})`,
            serviceType: "Manual and automatic driving lessons",
            ...(a.summary ? { description: a.summary } : {}),
            url,
            provider: { "@id": "https://www.gsmdrivingschool.com/#school" },
            areaServed: { "@type": "Place", name: `${a.area}, London ${a.postcode}` },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.gsmdrivingschool.com/" },
              { "@type": "ListItem", position: 2, name: "Areas we cover", item: "https://www.gsmdrivingschool.com/areas" },
              { "@type": "ListItem", position: 3, name: a.area, item: url },
            ],
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: a.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        },
      ],
    };
  },
  component: AreaPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl">Area not found</h1>
      <p className="mt-2 text-muted-foreground">
        We cover High Street Kensington, Notting Hill and neighbouring parts of West London.
      </p>
      <Link to="/areas" className="mt-6 inline-block text-primary underline">
        See all areas
      </Link>
    </div>
  ),
});

function AreaPage() {
  const a = Route.useLoaderData() as AreaPage;
  const enquiryHref = whatsappLink(areaEnquiryMessage(a));

  return (
    <div className="flex flex-col">
      <section className="bg-secondary/40 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {a.postcode} · West London
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {a.slug === "kensington" ? "Driving lessons in High Street Kensington" : `Driving Lessons in ${a.area}`}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{a.intro}</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-accent text-accent" />
            <a href="https://maps.google.com/?cid=12315071950298926858" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">
              Read our reviews on Google
            </a>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button
              asChild
              size="lg"
              className="min-h-12 w-full rounded-none bg-[#25D366] text-white hover:bg-[#1ebe57] sm:w-auto"
            >
              <a
                href={enquiryHref}
                data-testid="area-whatsapp-enquiry"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick("whatsapp", `Area page – ${a.area}`)} data-track-location="area_hero"
              >
                <WhatsAppIcon className="mr-2 h-4 w-4" />
                WhatsApp about {a.area} lessons
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-12 w-full rounded-none sm:w-auto">
              <a
                href="tel:+447961585231"
                onClick={() => trackContactClick("phone", `Area page – ${a.area}`)} data-track-location="area_hero"
              >
                <Phone className="mr-2 h-4 w-4" />
                Call 07961 585231
              </a>
            </Button>
          </div>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground" data-testid="area-reply-hours">
            Message us on WhatsApp at any time. We reply during our regular hours: {LESSON_HOURS_TEXT}{" "}
            (UK time). Meeting points are agreed by arrangement.
          </p>
        </div>
      </section>

      {a.slug === "kensington" ? (
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border-2 border-primary/25 bg-card p-5 shadow-[0_6px_0_0_var(--color-primary),0_14px_24px_-10px_rgba(19,56,46,0.45)] sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-primary">
                Your driving lessons in High Street Kensington
              </h2>
              <p className="mt-3 text-muted-foreground">
                High Street Kensington is our main focus for new learners. We meet you at an agreed
                point in High Street Kensington (W8) and teach one-to-one from there, so you learn on
                the same busy West London roads you will drive on after your test.
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                <li className="rounded-xl border bg-background p-4"><strong className="text-foreground">Manual or automatic</strong><span className="block text-sm text-muted-foreground">Choose the car that suits you; both are available.</span></li>
                <li className="rounded-xl border bg-background p-4"><strong className="text-foreground">Flexible lesson length</strong><span className="block text-sm text-muted-foreground">Length is agreed when you book; lessons are paid before they take place.</span></li>
                <li className="rounded-xl border bg-background p-4"><strong className="text-foreground">Patient tuition</strong><span className="block text-sm text-muted-foreground">Calm, clear teaching for beginners and nervous learners alike.</span></li>
                <li className="rounded-xl border bg-background p-4"><strong className="text-foreground">Fair, simple prices</strong><span className="block text-sm text-muted-foreground">George's automatic lessons from £70 per hour on weekdays; 48 hours' notice to cancel or reschedule.</span></li>
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="btn-3d rounded-2xl bg-primary text-primary-foreground">
                  <a href="tel:+447961585231">Call 07961 585231</a>
                </Button>
                <Button asChild variant="outline" className="rounded-2xl border-2 border-primary">
                  <a href="https://wa.me/447961585231" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
                </Button>
                <Button asChild variant="outline" className="rounded-2xl border-2 border-primary">
                  <Link to="/contact">Send an enquiry</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold">
            Why learners in {a.area} choose GSM
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {a.highlights.map((h) => (
              <li
                key={h}
                className="rounded-lg border  bg-card p-5 text-sm text-foreground box-3d"
              >
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-secondary/30 py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold">What your lessons in {a.area} cover</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {a.routes}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[a.postcode, ...a.nearbyPostcodes].map((pc) => (
              <span
                key={pc}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
              >
                <MapPin className="h-3 w-3" />
                {pc}
              </span>
            ))}
          </div>
        </div>
      </section>

      {a.advice?.length ? (
        <section className="py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold">
              Practical advice for learning to drive in {a.area}
            </h2>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
              These are examples of what the area offers, not a fixed route. Your instructor chooses
              where to drive according to your stage.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {a.advice.map((item) => (
                <article key={item.title} className="rounded-lg border bg-card p-5 box-3d">
                  <h3 className="font-display text-lg font-semibold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-secondary/30 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="box-3d rounded-2xl bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-primary">
              Patient, structured lessons in {a.area}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
              George teaches gently and carefully: we agree a manageable goal, start somewhere quiet
              and suitable, explain why each skill matters and build up to safe, confident,
              independent driving. Driving lessons for nervous beginners in West London are
              welcome, as is support after an unsuccessful test.
            </p>
            <Link
              to="/how-i-teach"
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
            >
              Read how George teaches
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              You can also{" "}
              <Link to="/youtube" className="font-medium text-primary underline underline-offset-4">
                watch our short driving videos
              </Link>{" "}
              or{" "}
              <a
                href="https://maps.google.com/?cid=12315071950298926858"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4"
              >
                read what learners say on Google
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold">{a.area} driving lessons — FAQ</h2>
          <div className="mt-6 space-y-4">
            {a.faqs.map((f) => (
              <Card key={f.q} className="border-border">
                <CardContent className="p-6">
                  <h3 className="font-display text-lg font-semibold">{f.q}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">
            Book your first lesson in {a.area}
          </h2>
          <p className="mt-3 opacity-80">
            Message us on WhatsApp with your postcode and preferred times. Messages are welcome at
            any time and we reply during our regular hours.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-none bg-[#25D366] text-white hover:bg-[#1ebe57]"
            >
              <a
                href={enquiryHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick("whatsapp", `Area page CTA – ${a.area}`)} data-track-location="area_bottom_cta"
              >
                <WhatsAppIcon className="mr-2 h-4 w-4" />
                WhatsApp now
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary" className="rounded-none">
              <a
                href="mailto:gsmdrivingschool@outlook.com"
                onClick={() => trackContactClick("email", `Area page CTA – ${a.area}`)}
              >
                <Mail className="mr-2 h-4 w-4" />
                Email us
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl font-semibold">Other areas we cover</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {areas
              .filter((x) => x.slug !== a.slug && !x.pendingConfirmation)
              .map((x) => (
                <Link
                  key={x.slug}
                  to="/areas/$area"
                  params={{ area: x.slug }}
                  className="rounded-full border border-border bg-card px-4 py-1.5 text-sm hover:bg-accent/10"
                >
                  {x.area} ({x.postcode})
                </Link>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
