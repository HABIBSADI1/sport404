import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { SportGrid } from "./sport-card";
import { AnswerBox } from "./sections";
import { toCard } from "@/lib/to-card";
import { getSportsBy } from "@/lib/content";
import { buildMetadata, itemListLd } from "@/lib/seo";
import { facets, type FacetKey } from "@/lib/taxonomy";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const facetParams = (key: FacetKey) =>
  Object.keys(facets[key].items).filter((id) => getSportsBy(key, id).length > 0);

export function facetMetadata(key: FacetKey, id: string): Metadata {
  const facet = facets[key];
  const item = facet.items[id];
  if (!item) return {};
  return buildMetadata({
    title: ("seoTitle" in item && item.seoTitle) || facet.heading(item.label),
    description: item.description.slice(0, 160),
    path: `/${facet.path}/${id}`,
    // Thin pages (no sports yet) stay out of the index until they have content.
    noindex: getSportsBy(key, id).length === 0,
  });
}

export function FacetPage({ facetKey, id }: { facetKey: FacetKey; id: string }) {
  const facet = facets[facetKey];
  const item = facet.items[id];
  if (!item) notFound();
  const sports = getSportsBy(facetKey, id);
  // Major and Olympic sports are not "rare", so they never headline a region's answer.
  const notRare = new Set(["major-sports", "olympic"]);
  const picks = sports
    .filter((s) => facetKey === "category" || !notRare.has(s.category))
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 6);
  const path = `/${facet.path}/${id}`;

  return (
    <Container className="pt-8">
      <Breadcrumbs
        items={[
          { name: t("Explore"), href: "/explore" },
          { name: item.label, href: path },
        ]}
      />
      <header className="mt-8 max-w-3xl">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">{facet.title}</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{facet.heading(item.label)}</h1>
        <p className="mt-5 max-w-[68ch] sm:text-justify text-lg leading-relaxed hyphens-auto text-muted-foreground">
          {item.description}
        </p>
        {/* Direct answer to "name a rare sport played with a ball"-style searches, featured sports first. */}
        {"lead" in item && item.lead && picks.length > 1 && (
          <div className="mt-8">
            <AnswerBox
              summary={
                <>
                  {item.lead} include{" "}
                  {picks.map((s, i) => (
                    <span key={s.slug}>
                      {i > 0 && (i === picks.length - 1 ? " and " : ", ")}
                      <Link href={`/sports/${s.slug}`} className="text-primary underline-offset-4 hover:underline">
                        {s.title}
                      </Link>
                    </span>
                  ))}
                  .
                </>
              }
            />
          </div>
        )}
      </header>

      <nav aria-label={`Other ${facet.title.toLowerCase()}`} className="mt-8 flex flex-wrap gap-2">
        {facetParams(facetKey).map((otherId) => [otherId, facet.items[otherId]!] as const).map(([otherId, other]) => (
          <Link
            key={otherId}
            href={`/${facet.path}/${otherId}`}
            aria-current={otherId === id ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary",
              otherId === id && "border-primary bg-primary text-primary-foreground hover:text-primary-foreground",
            )}
          >
            {other.label}
          </Link>
        ))}
      </nav>

      <section aria-label="Sports" className="mt-12">
        {sports.length ? (
          <>
            <SportGrid sports={sports.map(toCard)} headingLevel="h2" />
            <JsonLd data={itemListLd(sports.map((s) => ({ name: s.title, href: `/sports/${s.slug}` })))} />
          </>
        ) : (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            We&apos;re researching sports for this section. In the meantime,{" "}
            <Link href="/sports" className="text-primary underline underline-offset-4">
              browse every sport
            </Link>
            .
          </p>
        )}
      </section>
    </Container>
  );
}
