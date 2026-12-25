import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { areas as allAreas, publicAreas as areas } from "@/data/areas";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { listAreas } from "@/lib/local-content.functions";

export const Route = createFileRoute("/areas/")({
  head: () => ({
    meta: [
      { title: "West London Driving Lesson Areas | GSM Driving School" },
      {
        name: "description",
        content:
          "Driving lessons in High Street Kensington, Notting Hill, Holland Park, South Kensington, Paddington, Queensway, Ladbroke Grove, Harrow Road, East Acton and nearby. Find your area.",
      },
      { property: "og:title", content: "West London Driving Lesson Areas | GSM Driving School" },
      {
        property: "og:description",
        content:
          "Driving lessons across W8, W11, W14, W2, W9, W10, W12, W3 and SW7. Manual and automatic, meeting points by arrangement.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://www.gsmdrivingschool.com/areas" },
    ],
    links: [{ rel: "canonical", href: "https://www.gsmdrivingschool.com/areas" }],
  }),
  component: AreasIndex,
});

function areaPriority(slug: string) {
  return slug === "kensington" ? 0 : slug === "notting-hill" ? 1 : 2;
}

function AreasIndex() {
  const listFn = useServerFn(listAreas);
  const { data: dbRows } = useQuery({ queryKey: ["areas-public"], queryFn: () => listFn() });
  const hidden = new Set(allAreas.filter((a) => a.pendingConfirmation).map((a) => a.slug));
  const enabled = (dbRows ?? []).filter((r) => r.enabled && !hidden.has(r.slug));
  const list =
    enabled.length > 0
      ? [
          ...enabled.map((r) => ({ slug: r.slug, area: r.area, postcode: r.postcode })),
          // Built-in area pages not yet saved in settings (e.g. North Kensington).
          ...areas.filter((a) => !enabled.some((r) => r.slug === a.slug)),
        ]
      : areas;
  return (
    <div className="flex flex-col">
      <section className="bg-secondary/40 py-10 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Areas we cover
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Driving lessons across West London. Pick your area for local advice, what lessons
            cover and answers to common questions. Meeting points are agreed by arrangement.
          </p>
        </div>
      </section>
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5">
            {[...list].sort((x, y) => areaPriority(x.slug) - areaPriority(y.slug)).map((a) => {
              const name = a.slug === "kensington" ? "High Street Kensington" : a.area;
              return (
                <Link
                  key={a.slug}
                  to="/areas/$area"
                  params={{ area: a.slug }}
                  className="group flex min-h-[132px] flex-col justify-between rounded-2xl border-2 border-primary/25 bg-card p-4 shadow-[0_6px_0_0_var(--color-primary),0_14px_24px_-10px_rgba(19,56,46,0.45)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_0_0_var(--color-primary),0_20px_30px_-12px_rgba(19,56,46,0.5)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary-foreground">
                    <MapPin className="h-3 w-3" />
                    {a.postcode}
                  </span>
                  <h2 className="mt-3 font-display text-base font-semibold leading-tight text-foreground sm:text-lg">
                    {name}
                  </h2>
                  <span className="mt-2 text-xs font-medium text-primary">Driving lessons →</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-10 rounded-2xl border-2 border-primary/25 bg-secondary/50 p-5 shadow-[0_6px_0_0_var(--color-primary)] sm:p-6">
            <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
              Can't see your street?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              If you live close to one of these areas, send us your postcode. Where an instructor
              is available we agree a convenient meeting point with you. We have no fixed pickup
              points.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Ask about a meeting point
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
