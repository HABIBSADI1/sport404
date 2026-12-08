import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CompassIcon } from "lucide-react";
import { AdSlot } from "@/components/ads/ad-slot";
import { NewsletterForm } from "@/components/forms";
import { Container } from "@/components/layout/container";
import { FadeIn } from "@/components/motion/fade-in";
import { SectionHeading } from "@/components/sport/sections";
import { SportGrid } from "@/components/sport/sport-card";
import { toCard } from "@/lib/to-card";
import { HeroSpotlight } from "@/components/sport/hero-spotlight";
import { RandomSportButton } from "@/components/sport/random-sport";
import { SportTicker } from "@/components/sport/sport-ticker";
import { Button } from "@/components/ui/button";
import { getAllPosts, getAllSports, getSportsBy } from "@/lib/content";
import { photoFor } from "@/lib/images";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { categories, regions } from "@/lib/taxonomy";
import { formatDate } from "@/lib/utils";
import { isFa, t } from "@/lib/i18n";

export const metadata = buildMetadata({
  title: `${site.name}: Unusual, Obscure & Rare Sports Explained`,
  description: site.description,
  path: "/",
  keywords: ["unusual sports", "obscure sports", "weird sports", "rare sports", "strange sports from around the world"],
});

export default function HomePage() {
  const sports = getAllSports();
  // Early on few sports are live: fall back to the newest ones so the page is never empty.
  // Always 8 cards (flagged ones first, topped up with the newest) so SportGrid's fullRows leaves no half rows.
  const featured = [...sports.filter((s) => s.featured), ...sports.filter((s) => !s.featured)].slice(0, 8);
  // Newest go-lives (sports are sorted by `published`), so each new page gets a link from the homepage.
  const recent = sports.filter((s) => !featured.includes(s)).slice(0, 8);
  const spotlight = featured[0];
  const posts = getAllPosts().slice(0, 3);
  const regionCount = new Set(sports.map((s) => s.region)).size;
  const liveRegions = Object.entries(regions).filter(([id]) => getSportsBy("region", id).length > 0);

  return (
    <>
      {/* Hero: no entrance animation, so the LCP heading paints on first frame. */}
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_70%)]"
        />
        <Container className="relative grid items-center gap-10 py-10 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <CompassIcon className="size-3.5 text-primary" aria-hidden /> {site.tagline}
            </p>
            <h1 className="mt-6 text-5xl leading-[0.95] font-semibold sm:text-6xl xl:text-7xl">
              {isFa() ? (
                t("The world’s unusual sports, explained.")
              ) : (
                <>
                  The world&apos;s <em className="font-medium text-primary">unusual</em> sports, explained.
                </>
              )}
            </h1>
            <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {t(
                "{0} is a guide to obscure and rare sports, from kick volleyball in Bangkok to hockey on the bottom of a pool. Each sport gets a plain-English answer, the real rules, and where you can try it.",
                site.name,
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/sports">
                  {t("Browse all sports")} <ArrowRightIcon aria-hidden className="rtl:rotate-180" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/difficulty/beginner">{t("Easy ones to try first")}</Link>
              </Button>
              <RandomSportButton slugs={sports.map((x) => x.slug)} variant="ghost" />
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t pt-6">
              {[
                [sports.length, t("Sports profiled")],
                [Object.keys(categories).length, t("Categories")],
                [regionCount, t("Regions")],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-display text-3xl font-semibold">{n}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="order-first lg:order-none lg:col-span-5">
            <HeroSpotlight
              cta={t("Read")}
              spots={sports
                .filter((s) => photoFor(s.slug))
                .map((s) => ({
                  slug: s.slug,
                  title: s.title,
                  tagline: s.tagline,
                  src: photoFor(s.slug)!,
                  alt: s.imageAlt,
                }))}
            />
          </div>
        </Container>
      </section>

      <SportTicker sports={[...sports].sort((a, b) => a.title.localeCompare(b.title))} />

      <Container>
        <section aria-labelledby="featured" className="pt-20">
          <FadeIn>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading id="featured" kicker={t("Start here")}>
                {t("Featured sports")}
              </SectionHeading>
              <Link
                href="/sports"
                className="mb-8 flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                {t("View all {0}", sports.length)} <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
            <SportGrid sports={featured.map(toCard)} fullRows />
          </FadeIn>
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="recent" className="pt-20">
            <FadeIn>
              <SectionHeading id="recent" kicker={t("Just added")}>
                {t("Recently added sports")}
              </SectionHeading>
              <SportGrid sports={recent.map(toCard)} fullRows />
            </FadeIn>
          </section>
        )}

        {spotlight && (
          <section aria-labelledby="spotlight" className="pt-24">
            <FadeIn>
              <div className="grid grid-cols-1 overflow-hidden rounded-3xl border bg-card lg:grid-cols-2">
                <div className="relative aspect-[3/2] lg:aspect-auto">
                  {photoFor(spotlight.slug) ? (
                    <Image
                      src={photoFor(spotlight.slug)!}
                      alt={spotlight.imageAlt}
                      fill
                      sizes="(min-width:1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div aria-hidden className="absolute inset-0 bg-muted" />
                  )}
                </div>
                <div className="flex flex-col justify-center gap-5 p-8 sm:p-12">
                  <p className="text-xs font-semibold tracking-widest text-primary uppercase">{t("Spotlight")}</p>
                  <h2 id="spotlight" className="text-3xl font-semibold sm:text-4xl">
                    {t("What Is {0}?", spotlight.title)}
                  </h2>
                  <p className="leading-relaxed hyphens-auto text-muted-foreground sm:text-justify">
                    {spotlight.summary}
                  </p>
                  <Button asChild variant="outline" className="self-start whitespace-normal">
                    <Link href={`/sports/${spotlight.slug}`}>
                      {t("Read the full guide")} <ArrowRightIcon aria-hidden className="rtl:rotate-180" />
                    </Link>
                  </Button>
                </div>
              </div>
            </FadeIn>
          </section>
        )}

        <AdSlot slot="home-leaderboard" format="leaderboard" className="mt-20" />

        <section aria-labelledby="categories" className="pt-20">
          <FadeIn>
            <SectionHeading id="categories" kicker={t("Browse by type")}>
              {t("Categories")}
            </SectionHeading>
            <ul className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(categories).map(([id, c]) => {
                const count = getSportsBy("category", id).length;
                if (!count) return null;
                return (
                  <li key={id} className="bg-card">
                    <Link
                      href={`/categories/${id}`}
                      className="group flex h-full flex-col gap-2 p-6 transition-colors hover:bg-muted/60"
                    >
                      <span className="flex items-baseline justify-between">
                        <span className="font-display text-xl font-semibold group-hover:text-primary">{c.label}</span>
                        <span className="text-xs text-muted-foreground">{count}</span>
                      </span>
                      <span className="line-clamp-2 text-sm text-muted-foreground">{c.description}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </FadeIn>
        </section>

        <section aria-labelledby="regions" className="pt-20">
          <FadeIn>
            <SectionHeading id="regions" kicker={t("Browse by place")}>
              {t("Around the world")}
            </SectionHeading>
            {/* One row of N on wide screens; below that flex-1 items stretch so no row is left half empty. */}
            <ul
              className="flex flex-wrap gap-4 lg:grid lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
              style={{ "--cols": liveRegions.length } as React.CSSProperties}
            >
              {liveRegions.map(([id, r]) => (
                <li key={id} className="min-w-40 flex-1 lg:min-w-0">
                  <Link
                    href={`/regions/${id}`}
                    className="group flex items-center justify-between rounded-2xl border bg-card px-5 py-6 transition-all hover:border-primary/40 hover:shadow-md"
                  >
                    <span className="font-display text-lg font-semibold sm:text-xl">{r.label}</span>
                    <ArrowRightIcon
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </FadeIn>
        </section>

        {posts.length > 0 && (
          <section aria-labelledby="guides" className="pt-24">
            <FadeIn>
              <SectionHeading id="guides" kicker={t("From the journal")}>
                {t("Latest guides")}
              </SectionHeading>
              <ul className="flex flex-wrap gap-6">
                {posts.map((p) => (
                  <li key={p.slug} className="min-w-72 flex-1">
                    <article className="group relative flex h-full flex-col gap-3 rounded-2xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
                      <p className="text-xs text-muted-foreground">
                        <time dateTime={p.published}>{formatDate(p.published)}</time> ·{" "}
                        {t("{0} min read", p.readingMinutes)}
                      </p>
                      <h3 className="text-xl leading-snug font-semibold">
                        <Link
                          href={`/blog/${p.slug}`}
                          className="group-hover:text-primary after:absolute after:inset-0"
                        >
                          {p.title}
                        </Link>
                      </h3>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                    </article>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </section>
        )}

        <section aria-labelledby="newsletter" className="pt-24">
          <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-14 text-background sm:px-12">
            <div aria-hidden className="absolute -end-20 -top-20 size-72 rounded-full bg-primary/40 blur-3xl" />
            <div className="relative grid items-center gap-8 lg:grid-cols-2">
              <div>
                <h2 id="newsletter" className="text-3xl font-semibold sm:text-4xl">
                  {t("One strange sport, every fortnight.")}
                </h2>
                <p className="mt-3 max-w-md opacity-80">
                  {t(
                    "The Sport 404 Dispatch: a short email with one sport, how it’s played, and where you can try it.",
                  )}
                </p>
              </div>
              {/* On the inverted band, status/error text inherits the band's text colour for contrast. */}
              <NewsletterForm className="[&_p]:text-current" />
            </div>
          </div>
        </section>
      </Container>
    </>
  );
}
