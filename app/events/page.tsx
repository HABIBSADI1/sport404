import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { SectionHeading } from "@/components/sport/sections";
import { getAllEvents, getSport } from "@/lib/content";
import { buildMetadata, itemListLd } from "@/lib/seo";
import { eventWhen } from "@/lib/utils";

// The calendar's year is the year most listed events fall in, so the title rolls over with the content.
const year = () => {
  const counts = new Map<string, number>();
  for (const e of getAllEvents()) counts.set(e.date.slice(0, 4), (counts.get(e.date.slice(0, 4)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
};

export const metadata = buildMetadata({
  title: `Weird Sports Events Calendar ${year()}: Dates & Places`,
  description: `Dates for the world's weirdest sports events in ${year()}, from cheese rolling and bog snorkelling to the Haxey Hood, with where they happen and how to watch.`,
  path: "/events",
  keywords: [`weird sports events ${year()}`, "unusual sporting events calendar", "quirky events uk"],
});

export default function EventsPage() {
  const events = getAllEvents();
  const months = new Map<string, typeof events>();
  for (const e of events) months.set(e.date.slice(0, 7), [...(months.get(e.date.slice(0, 7)) ?? []), e]);
  const monthName = (ym: string) =>
    new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: "Events", href: "/events" }]} />
      <header className="mt-8 mb-12 max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Weird sports events calendar {year()}</h1>
        <p className="mt-5 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
          When and where the world&apos;s strangest sporting events happen, month by month. Dates fixed by custom are
          listed as days; events whose organisers have not announced a date yet are listed by month.
        </p>
      </header>
      <div className="space-y-14">
        {[...months.entries()].map(([ym, list]) => (
          <section key={ym} aria-labelledby={`m-${ym}`}>
            <SectionHeading id={`m-${ym}`}>{monthName(ym)}</SectionHeading>
            <ul className="grid gap-4 sm:grid-cols-2">
              {list.map((e) => (
                <li key={e.slug} className="rounded-2xl border bg-card p-5">
                  <p className="text-sm text-muted-foreground">{eventWhen(e)}</p>
                  <Link href={`/events/${e.slug}`} className="mt-1 block text-lg font-semibold hover:text-primary">
                    {e.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {e.place} ·{" "}
                    <Link href={`/sports/${e.sport}`} className="underline-offset-4 hover:underline">
                      {getSport(e.sport)?.title}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <JsonLd data={itemListLd(events.map((e) => ({ name: e.name, href: `/events/${e.slug}` })))} />
    </Container>
  );
}
