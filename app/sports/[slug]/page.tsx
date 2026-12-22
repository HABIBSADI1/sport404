import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  ExternalLinkIcon,
  GaugeIcon,
  GlobeIcon,
  LandmarkIcon,
  MapPinIcon,
  TrophyIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react";
import { AdSlot } from "@/components/ads/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { FadeIn } from "@/components/motion/fade-in";
import { JsonLd } from "@/components/seo/json-ld";
import { ReadingProgress } from "@/components/sport/reading-progress";
import { AnswerBox, Faq, SectionHeading } from "@/components/sport/sections";
import { Toc } from "@/components/sport/toc";
import { FavoritesCard, FavoritesInline } from "@/components/favorites-button";
import { SportGrid } from "@/components/sport/sport-card";
import { toCard } from "@/lib/to-card";
import { VideoEmbed } from "@/components/sport/video-embed";
import { getAllSports, getEventsForSport, getRelatedSports, getSport, type Heading } from "@/lib/content";
import { Mdx } from "@/lib/mdx";
import { articleLd, buildMetadata, faqLd } from "@/lib/seo";
import { authors } from "@/lib/site";
import { categories, difficulties, regions, tags } from "@/lib/taxonomy";
import { creditsFor, galleryFor, photoFor, sceneAlt } from "@/lib/images";
import { eventWhen, formatDate } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSports().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sports/[slug]">) {
  const sport = getSport((await params).slug);
  if (!sport) return {};
  return buildMetadata({
    title: sport.seoTitle ?? `${sport.title}: Rules, History & How to Play`,
    description: sport.description,
    path: `/sports/${sport.slug}`,
    keywords: sport.keywords,
    type: "article",
    published: sport.published,
    updated: sport.updated,
    image: `/sports/${sport.slug}/opengraph-image`,
  });
}

/** Template-rendered sections, in page order, so the TOC and the page can't drift apart. */
const fixedSections = {
  glossary: { id: "glossary", text: t("Key Terms") },
  equipment: { id: "equipment", text: t("Equipment") },
  where: { id: "where-its-played", text: t("Where It's Played") },
  events: { id: "famous-events-and-championships", text: t("Famous Events & Championships") },
  records: { id: "records", text: t("Records & Notable Names") },
  champions: { id: "champions", text: t("Roll of Honour") },
  legends: { id: "legends", text: t("Legends of the Game") },
  facts: { id: "interesting-facts", text: t("Interesting Facts") },
  gallery: { id: "gallery", text: t("Gallery") },
  video: { id: "video", text: t("Watch") },
  faq: { id: "faq", text: t("Frequently Asked Questions") },
  sources: { id: "sources", text: t("Sources & Further Reading") },
} as const;

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-16 mb-6 border-t pt-10 text-2xl font-semibold sm:text-3xl before:mb-4 before:block before:h-1 before:w-10 before:rounded-full before:bg-primary before:content-['']">
      {children}
    </h2>
  );
}

export default async function SportPage({ params }: PageProps<"/sports/[slug]">) {
  const sport = getSport((await params).slug);
  if (!sport) notFound();

  const path = `/sports/${sport.slug}`;
  const category = categories[sport.category];
  const photo = photoFor(sport.slug);
  const gallery = galleryFor(sport.slug);
  // Our own illustrations share one credit line instead of repeating it per image.
  const credits = creditsFor(sport.slug).filter((c, i, all) => c.page || all.findIndex((x) => !x.page && x.author === c.author) === i);
  const related = getRelatedSports(sport, 3);
  const upcoming = getEventsForSport(sport.slug);
  const author = authors[sport.author];
  const quickId = "how-to-play-quick-guide";
  // Optional sections (video is added per sport later) appear on the page and in the TOC only when they have data.
  const hidden = new Set<string>([
    ...(sport.youtubeId ? [] : [fixedSections.video.id]),
    ...(sport.glossary ? [] : [fixedSections.glossary.id]),
    ...(sport.records ? [] : [fixedSections.records.id]),
    ...(sport.champions ? [] : [fixedSections.champions.id]),
    ...(sport.legends ? [] : [fixedSections.legends.id]),
    ...(gallery.length ? [] : [fixedSections.gallery.id]),
  ]);
  const toc: Heading[] = [
    ...(sport.quickGuide ? [{ id: quickId, text: t("Quick Guide"), depth: 2 as const }] : []),
    ...sport.headings,
    ...Object.values(fixedSections)
      .filter((s) => !hidden.has(s.id))
      .map((s) => ({ ...s, depth: 2 as const })),
  ];

  // Alphabetical neighbours for prev/next navigation (internal linking across the whole atlas).
  const alpha = [...getAllSports()].sort((a, b) => a.title.localeCompare(b.title));
  const i = alpha.findIndex((s) => s.slug === sport.slug);
  const prev = alpha[(i - 1 + alpha.length) % alpha.length]!;
  const next = alpha[(i + 1) % alpha.length]!;

  const glance = [
    {
      icon: GlobeIcon,
      label: t("Origin"),
      value: [sport.origin.country, sport.origin.year].filter(Boolean).join(", "),
    },
    { icon: UsersIcon, label: t("Players"), value: sport.players },
    { icon: ClockIcon, label: t("Duration"), value: sport.duration },
    { icon: GaugeIcon, label: t("Difficulty"), value: difficulties[sport.difficulty].label },
    { icon: MapPinIcon, label: t("Heartland"), value: regions[sport.region].label },
    ...(sport.governingBody ? [{ icon: LandmarkIcon, label: t("Governing body"), value: sport.governingBody }] : []),
  ];

  return (
    <div style={{ "--hue": category.hue } as React.CSSProperties}>
      {/* Raster OG image for schema: Google ignores SVG in Article.image. */}
      <JsonLd data={articleLd(sport, path, ...(photo ? [photo.split("?")[0]!] : []), `${path}/opengraph-image`)} />
      <JsonLd data={faqLd(sport.faqs)} />
      <ReadingProgress />

      {/* Hero band: static on purpose (no motion) so the LCP element paints immediately. */}
      <header className="relative overflow-hidden border-b bg-[oklch(0.22_0.012_60)] text-[oklch(0.97_0.01_85)]">
        {/* Texture: the hero photo at a tiny size (sizes=64px), blurred; a full-size blurred image cost ~3 s of mobile LCP. */}
        {photo && (
          <Image
            src={photo}
            alt=""
            aria-hidden
            fill
            sizes="64px"
            quality={40}
            className="scale-110 object-cover opacity-60 blur-xl"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(50rem_30rem_at_80%_30%,oklch(0.6_0.15_40/0.3),transparent_70%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-r from-[oklch(0.2_0.012_60)] via-[oklch(0.2_0.012_60/0.7)] to-[oklch(0.2_0.012_60/0.25)]"
        />
        <Container className="relative py-10 lg:py-16">
          <div className="[&_a]:text-inherit [&_nav]:text-[oklch(0.85_0.02_85)] [&_[aria-current]]:text-white [&_[aria-current]]:font-medium">
            <Breadcrumbs
              items={[
                { name: t("Sports"), href: "/sports" },
                { name: category.label, href: `/categories/${sport.category}` },
                { name: sport.title, href: path },
              ]}
            />
          </div>
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                {[
                  [category.label, `/categories/${sport.category}`],
                  [regions[sport.region].label, `/regions/${sport.region}`],
                  [difficulties[sport.difficulty].label, `/difficulty/${sport.difficulty}`],
                  ...sport.tags.map((tag) => [tags[tag].label, `/tags/${tag}`]),
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href!}
                    className="rounded-full border border-white/25 bg-white/10 px-3 py-1 backdrop-blur transition-colors hover:bg-white/20"
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <h1 className="text-4xl leading-[1.02] font-semibold sm:text-5xl xl:text-6xl">
                {t("What Is {0}?", sport.title)}
              </h1>
              {/* Outside the H1 so the heading is just the question; -mt pulls it back to the old spacing. */}
              <p className="-mt-3 font-sans text-lg font-normal tracking-normal text-[oklch(0.88_0.03_85)] sm:text-xl">
                {sport.tagline}
              </p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[oklch(0.85_0.02_85)]">
                <span>
                  {t("By")}{" "}
                  <Link
                    href={author.url}
                    rel="author"
                    className="font-medium text-white underline-offset-4 hover:underline"
                  >
                    {author.name}
                  </Link>
                </span>
                <span aria-hidden>·</span>
                <span>
                  {t("Published")} <time dateTime={sport.published}>{formatDate(sport.published)}</time>
                </span>
                {sport.updated !== sport.published && (
                  <>
                    <span aria-hidden>·</span>
                    <span>
                      {t("Updated")} <time dateTime={sport.updated}>{formatDate(sport.updated)}</time>
                    </span>
                  </>
                )}
                <span aria-hidden>·</span>
                <span>{t("{0} min read", sport.readingMinutes)}</span>
                <span aria-hidden>·</span>
                <FavoritesInline />
              </p>
            </div>
            <figure className="lg:col-span-5">
              {photo ? (
                // Own photo: optimised by next/image, preloaded as the LCP element.
                <div className="relative aspect-[3/2] overflow-hidden rounded-3xl shadow-2xl border-2 border-[oklch(0.95_0.016_82)]/80 shadow-black/40">
                  <Image
                    src={photo}
                    alt={sport.imageAlt}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                // Drafts only: live sports must have a photo (enforced in lib/content.ts).
                <div
                  aria-hidden
                  className="aspect-[3/2] rounded-3xl bg-[oklch(0.45_0.08_var(--hue))] ring-1 ring-white/15"
                />
              )}
              {credits.length > 0 && (
                <p className="mt-3 text-[11px] leading-relaxed text-[oklch(0.8_0.02_85)] opacity-80">
                  {t("Photos:")} {/* CC licences ask for credit with a link to the source page. */}
                  {credits.map((c, i) => (
                    <span key={c.file}>
                      {i > 0 && "; "}
                      {c.page ? (
                        <>
                          <a href={c.page} rel="noopener nofollow" target="_blank" className="underline underline-offset-2">
                            {c.author ?? "Wikimedia Commons"}
                          </a>{" "}
                          ({c.license ?? "free licence"})
                        </>
                      ) : (
                        // Our own illustration with no source photo: nothing to link or license.
                        c.author
                      )}
                    </span>
                  ))}
                </p>
              )}
              {sport.aliases.length > 0 && (
                <figcaption className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-[oklch(0.85_0.02_85)]">
                  <span className="me-1">{t("Also known as:")}</span>
                  {sport.aliases.map((a) => (
                    <span key={a} className="rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/15">
                      {a}
                    </span>
                  ))}
                </figcaption>
              )}
            </figure>
          </div>
        </Container>
      </header>

      <Container>
        {/* Answer + at-a-glance strip overlap the hero edge for a magazine feel. */}
        <div className="relative z-10 -mt-10 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AnswerBox summary={sport.summary} />
          </div>
          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border bg-border shadow-2xl shadow-black/20 lg:col-span-5">
            {glance.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-3 bg-card p-4">
                <span className="cat-accent hidden size-8 shrink-0 place-items-center rounded-lg bg-[oklch(0.6_0.1_var(--hue)/0.12)] sm:grid lg:hidden xl:grid">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">{label}</dt>
                  <dd className="mt-0.5 text-sm leading-snug font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        {sport.mature && (
          <p className="mt-6 rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">
            {t("Content note: this page discusses nudity, animal welfare or other sensitive themes in a factual way.")}
          </p>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <article className="min-w-0 lg:col-span-8">
            <Toc headings={toc} className="mb-10 rounded-2xl border p-6 lg:hidden" />

            {sport.quickGuide && (
              <section aria-labelledby={quickId} className="mb-14 rounded-3xl border bg-card p-6 sm:p-8">
                <h2 id={quickId} className="text-2xl font-semibold">
                  {t("How to play {0} in {1} steps", sport.title, sport.quickGuide.length)}
                </h2>
                <ol className="mt-6 space-y-4">
                  {sport.quickGuide.map((step, n) => (
                    <li key={step} className="relative flex gap-4 pb-1 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:start-4 [&:not(:last-child)]:before:top-9 [&:not(:last-child)]:before:-bottom-4 [&:not(:last-child)]:before:w-px [&:not(:last-child)]:before:bg-border">
                      <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-[oklch(0.48_0.12_var(--hue))] text-sm font-semibold text-white">
                        {n + 1}
                      </span>
                      <p className="pt-1 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="prose prose-lg max-w-none [&>*]:max-w-[68ch] [&>h2:first-child]:mt-0 [&>h2:first-child]:border-0 [&>h2:first-child]:pt-0">
              <Mdx source={sport.body} />
            </div>

            <FavoritesCard className="mt-12" />

            {sport.glossary && (
              <>
                <SectionTitle id={fixedSections.glossary.id}>{fixedSections.glossary.text}</SectionTitle>
                <dl className="divide-y rounded-2xl border bg-card">
                  {sport.glossary.map((g) => (
                    <div key={g.term} className="grid gap-1 p-5 transition-colors hover:bg-muted/40 sm:grid-cols-[13rem_1fr] sm:gap-8">
                      <dt className="cat-accent font-display text-base leading-snug font-semibold">{g.term}</dt>
                      <dd className="leading-relaxed text-muted-foreground">{g.definition}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            <SectionTitle id={fixedSections.equipment.id}>{fixedSections.equipment.text}</SectionTitle>
            <ul className="grid gap-4 sm:grid-cols-2">
              {sport.equipment.map((e) => (
                <li key={e.name} className="flex gap-4 rounded-2xl border bg-card p-5">
                  <span className="cat-accent grid size-10 shrink-0 place-items-center rounded-xl bg-[oklch(0.6_0.1_var(--hue)/0.12)]">
                    <WrenchIcon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <strong className="block font-semibold">{e.name}</strong>
                    <span className="text-sm leading-relaxed text-muted-foreground">{e.note}</span>
                  </span>
                </li>
              ))}
            </ul>

            <SectionTitle id={fixedSections.where.id}>{fixedSections.where.text}</SectionTitle>
            <ul className="grid gap-3 sm:grid-cols-2">
              {sport.wherePlayed.map((w) => (
                <li key={w} className="flex gap-3 rounded-2xl border bg-card p-4 leading-relaxed">
                  <span className="cat-accent grid size-8 shrink-0 place-items-center rounded-full bg-[oklch(0.6_0.1_var(--hue)/0.12)]">
                    <MapPinIcon className="size-4" aria-hidden />
                  </span>
                  <span className="pt-1 text-sm">{w}</span>
                </li>
              ))}
            </ul>

            {!sport.mature && <AdSlot slot="sport-in-article" className="my-12" />}

            <SectionTitle id={fixedSections.events.id}>{fixedSections.events.text}</SectionTitle>
            <ol className="relative space-y-6 border-s-2 border-[oklch(0.6_0.1_var(--hue)/0.35)] ps-8">
              {sport.events.map((ev) => (
                <li key={ev.name} className="relative rounded-2xl border bg-card p-5">
                  <span className="cat-accent absolute -start-[2.98rem] top-5 grid size-7 place-items-center rounded-full border-2 border-current bg-background">
                    <TrophyIcon className="size-3.5" aria-hidden />
                  </span>
                  <h3 className="text-lg font-semibold">{ev.name}</h3>
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    <MapPinIcon className="size-3" aria-hidden /> {ev.place}
                  </p>
                  <p className="mt-3 sm:text-justify leading-relaxed hyphens-auto">{ev.note}</p>
                </li>
              ))}
            </ol>
            {upcoming.map((ev) => (
              <Link
                key={ev.slug}
                href={`/events/${ev.slug}`}
                className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-5 hover:bg-primary/10"
              >
                <span>
                  <span className="block text-xs font-semibold tracking-widest text-primary uppercase">{t("Next edition")}</span>
                  <span className="mt-1 block font-semibold">
                    {ev.name} {ev.date.slice(0, 4)}: {eventWhen(ev)}
                  </span>
                </span>
                <ArrowRightIcon className="size-5 shrink-0 text-primary" aria-hidden />
              </Link>
            ))}

            {sport.records && (
              <>
                <SectionTitle id={fixedSections.records.id}>{fixedSections.records.text}</SectionTitle>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {sport.records.map((r) => (
                    <li key={r.title} className="rounded-2xl border bg-card p-5">
                      <p className="cat-accent flex items-center gap-2 text-sm font-semibold">
                        <TrophyIcon className="size-4" aria-hidden /> {r.title}
                      </p>
                      <p className="mt-2 leading-relaxed">{r.detail}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {sport.champions && (
              <>
                <SectionTitle id={fixedSections.champions.id}>{fixedSections.champions.text}</SectionTitle>
                <div className="overflow-hidden rounded-2xl border bg-card">
                  <p className="flex items-center gap-2 border-b bg-[oklch(0.6_0.1_var(--hue)/0.08)] px-5 py-3 text-sm font-semibold">
                    <TrophyIcon className="cat-accent size-4" aria-hidden /> {sport.champions.event}
                  </p>
                  <table className="w-full text-start text-sm">
                    <tbody>
                      {sport.champions.rows.map((r) => (
                        <tr key={r.who} className="border-b last:border-0">
                          <th scope="row" className="w-1/3 px-5 py-3 text-start font-semibold">
                            {r.who}
                          </th>
                          <td className="px-5 py-3 text-muted-foreground">{r.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t px-5 py-2 text-xs text-muted-foreground">
                    {t("Last checked")} <time dateTime={sport.champions.checked}>{formatDate(sport.champions.checked)}</time> ·{" "}
                    <a href={sport.champions.source} rel="noopener nofollow" target="_blank" className="underline">
                      {t("Source")}
                    </a>
                  </p>
                </div>
              </>
            )}

            {sport.legends && (
              <>
                <SectionTitle id={fixedSections.legends.id}>{fixedSections.legends.text}</SectionTitle>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {sport.legends.map((l) => (
                    <li key={l.name} className="flex gap-4 rounded-2xl border bg-card p-5">
                      <span className="cat-accent grid size-11 shrink-0 place-items-center rounded-full bg-[oklch(0.6_0.1_var(--hue)/0.12)] font-display text-lg font-semibold">
                        {l.name.charAt(0)}
                      </span>
                      <div>
                        <p className="font-semibold">{l.name}</p>
                        {(l.country || l.era) && (
                          <p className="text-xs text-muted-foreground">{[l.country, l.era].filter(Boolean).join(" · ")}</p>
                        )}
                        <p className="mt-2 leading-relaxed">{l.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <SectionTitle id={fixedSections.facts.id}>{fixedSections.facts.text}</SectionTitle>
            <ol className="grid gap-4 sm:grid-cols-2">
              {sport.facts.map((f, n) => (
                <li key={f} className="relative overflow-hidden rounded-2xl border bg-card p-5 pt-12 transition-all before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-[oklch(0.6_0.1_var(--hue)/0.5)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
                  <span className="cat-accent absolute start-5 top-3 font-display text-3xl font-semibold opacity-80">
                    {String(n + 1).padStart(2, "0")}
                  </span>
                  <p className="leading-relaxed">{f}</p>
                </li>
              ))}
            </ol>

            {gallery.length > 0 && (
              <>
                <SectionTitle id={fixedSections.gallery.id}>{fixedSections.gallery.text}</SectionTitle>
                <div className="grid gap-4 sm:grid-cols-2">
                  {gallery.map((g, idx) => (
                    <figure
                      key={g.src}
                      className={`relative aspect-[3/2] overflow-hidden rounded-2xl border-2 border-foreground/75 bg-muted ${gallery.length % 2 === 1 && idx === 0 ? "sm:col-span-2" : ""}`}
                    >
                      <Image
                        src={g.src}
                        alt={sceneAlt(sport.slug, g.n) ?? `${sport.title}: illustration ${g.n - 1}`}
                        fill
                        sizes="(min-width: 1024px) 45vw, 100vw"
                        className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </figure>
                  ))}
                </div>
              </>
            )}

            {sport.youtubeId && (
              <>
                <SectionTitle id={fixedSections.video.id}>
                  {t("{0}: {1} explained", fixedSections.video.text, sport.title)}
                </SectionTitle>
                <VideoEmbed id={sport.youtubeId} title={sport.title} />
              </>
            )}

            <SectionTitle id={fixedSections.faq.id}>{fixedSections.faq.text}</SectionTitle>
            <Faq faqs={sport.faqs} />

            <SectionTitle id={fixedSections.sources.id}>{fixedSections.sources.text}</SectionTitle>
            <ol className="divide-y rounded-2xl border bg-card text-sm">
              {sport.sources.map((s, n) => (
                <li key={s.url} className="flex items-baseline gap-3 px-5 py-3">
                  <span className="w-5 shrink-0 font-mono text-xs text-muted-foreground">{n + 1}.</span>
                  <a
                    href={s.url}
                    rel="noopener nofollow"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {s.title} <ExternalLinkIcon className="size-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted-foreground">
              {t("Written in our own words from the sources above. Spotted an error?")}{" "}
              <Link href="/contact" className="underline underline-offset-4">
                {t("Tell us")}
              </Link>
              .
            </p>
          </article>

          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)] space-y-8">
              <Toc headings={toc} />
              {!sport.mature && <AdSlot slot="sport-sidebar" format="rectangle" />}
            </div>
          </aside>
        </div>

        {alpha.length > 1 && (
          <nav aria-label="More sports" className="mt-20 grid gap-4 sm:grid-cols-2">
            {[
              { s: prev, dir: "Previous", label: t("Previous sport A–Z"), Icon: ArrowLeftIcon },
              { s: next, dir: "Next", label: t("Next sport A–Z"), Icon: ArrowRightIcon },
            ].map(({ s, dir, label, Icon }) => (
              <Link
                key={dir}
                href={`/sports/${s.slug}`}
                className={`group flex items-center gap-4 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg ${dir === "Next" ? "sm:flex-row-reverse sm:text-end" : ""}`}
              >
                <Icon
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:scale-110 rtl:rotate-180"
                  aria-hidden
                />
                <span>
                  <span className="block text-xs tracking-widest text-muted-foreground uppercase">{label}</span>
                  <span className="font-display text-lg font-semibold">{s.title}</span>
                </span>
              </Link>
            ))}
          </nav>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-20">
            <FadeIn>
              <SectionHeading id="related" kicker={t("Keep exploring")}>
                {t("Sports like {0}", sport.title)}
              </SectionHeading>
              <SportGrid sports={related.map(toCard)} className="2xl:grid-cols-3" />
            </FadeIn>
          </section>
        )}
      </Container>
    </div>
  );
}
