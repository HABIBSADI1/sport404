import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, CalendarIcon, MapPinIcon } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { AnswerBox } from "@/components/sport/sections";
import { getAllEvents, getEvent, getSport } from "@/lib/content";
import { photoFor } from "@/lib/images";
import { Mdx } from "@/lib/mdx";
import { buildMetadata, eventLd } from "@/lib/seo";
import { eventWhen, formatDate } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllEvents().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">) {
  const e = getEvent((await params).slug);
  if (!e) return {};
  return buildMetadata({
    title: e.seoTitle ?? `${e.name} ${e.date.slice(0, 4)}: Date & How to Watch`,
    description: e.description,
    path: `/events/${e.slug}`,
    image: `/sports/${e.sport}/opengraph-image`,
  });
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  const sport = getSport(e.sport)!;
  const year = e.date.slice(0, 4);
  const when = eventWhen(e);
  const exact = e.date.length === 10;
  const photo = photoFor(sport.slug);
  const others = getAllEvents()
    .filter((o) => o.slug !== e.slug)
    .slice(0, 4);

  return (
    <Container className="max-w-3xl pt-8">
      {exact && <JsonLd data={eventLd(e, photo?.split("?")[0])} />}
      <Breadcrumbs
        items={[
          { name: "Events", href: "/events" },
          { name: e.name, href: `/events/${e.slug}` },
        ]}
      />
      <header className="mt-8">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">{sport.title}</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">
          {e.name} {year}
        </h1>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
          <li className="flex items-center gap-2">
            <CalendarIcon className="size-4 text-primary" aria-hidden />
            {exact ? <time dateTime={e.date}>{when}</time> : `${when} (date to be announced)`}
          </li>
          <li className="flex items-center gap-2">
            <MapPinIcon className="size-4 text-primary" aria-hidden />
            {e.place}
          </li>
        </ul>
      </header>

      <div className="mt-8">
        <AnswerBox
          summary={
            exact
              ? `The ${e.name} ${year} takes place on ${when} in ${e.place}. ${e.dateNote}`
              : `The ${e.name} ${year} is expected in ${when} in ${e.place}; the exact date has not been announced yet. ${e.dateNote}`
          }
        />
      </div>

      {photo && (
        <Image
          src={photo}
          alt={sport.imageAlt}
          width={1200}
          height={800}
          sizes="(min-width: 768px) 768px, 100vw"
          className="mt-10 aspect-[3/2] w-full rounded-2xl border object-cover"
        />
      )}

      {e.body.trim() && (
        <div className="prose prose-lg mt-10">
          <Mdx source={e.body} />
        </div>
      )}

      {e.watch && (
        <Block title={`How to watch the ${e.name}`}>
          <p className="text-lg leading-relaxed">{e.watch}</p>
        </Block>
      )}
      {e.enter && (
        <Block title={`Can you take part?`}>
          <p className="text-lg leading-relaxed">{e.enter}</p>
        </Block>
      )}

      {sport.champions && (
        <Block title="Recent winners">
          <p className="mb-3 text-muted-foreground">{sport.champions.event}</p>
          <table className="w-full rounded-2xl border bg-card text-sm">
            <tbody>
              {sport.champions.rows.map((r) => (
                <tr key={r.who} className="border-b last:border-0">
                  <th scope="row" className="w-1/3 px-4 py-3 text-start font-semibold">
                    {r.who}
                  </th>
                  <td className="px-4 py-3 text-muted-foreground">{r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">
            Last checked <time dateTime={sport.champions.checked}>{formatDate(sport.champions.checked)}</time> ·{" "}
            <a href={sport.champions.source} rel="noopener nofollow" target="_blank" className="underline">
              Source
            </a>
          </p>
        </Block>
      )}

      <Block title={`New to ${sport.title.toLowerCase().startsWith("the ") ? sport.title.slice(4) : sport.title}?`}>
        <p className="text-lg leading-relaxed">{sport.summary}</p>
        <Link href={`/sports/${sport.slug}`} className="mt-4 inline-flex items-center gap-1 font-medium text-primary hover:underline">
          Rules, history and where to play {sport.title} <ArrowRightIcon className="size-4" aria-hidden />
        </Link>
      </Block>

      <p className="mt-10 text-sm text-muted-foreground">
        Dates come from the organisers&apos; published schedule or long-standing custom and can change. We check them as
        the event approaches; last updated <time dateTime={e.updated}>{formatDate(e.updated)}</time>.
      </p>

      {others.length > 0 && (
        <Block title="More events coming up">
          <ul className="space-y-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/events/${o.slug}`} className="font-medium text-primary hover:underline">
                  {o.name}
                </Link>{" "}
                <span className="text-muted-foreground">· {eventWhen(o)}</span>
              </li>
            ))}
          </ul>
          <Link href="/events" className="mt-4 inline-flex items-center gap-1 font-medium text-primary hover:underline">
            Full events calendar <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        </Block>
      )}
    </Container>
  );
}
