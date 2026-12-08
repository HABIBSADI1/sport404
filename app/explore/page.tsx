import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { facetParams } from "@/components/sport/facet-page";
import { SectionHeading } from "@/components/sport/sections";
import { getSportsBy } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { facets, type FacetKey } from "@/lib/taxonomy";

export const metadata = buildMetadata({
  title: "Explore Unusual Sports by Category, Region & Difficulty",
  description:
    "Find obscure sports by type, by the part of the world they come from, or by how hard they are to pick up as a beginner.",
  path: "/explore",
});

export default function ExplorePage() {
  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: "Explore", href: "/explore" }]} />
      <header className="mt-8 mb-14 max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Explore the atlas</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Three ways in: what kind of game it is, where it is played, and how hard it is to start.
        </p>
      </header>
      <div className="space-y-20">
        {(Object.keys(facets) as FacetKey[]).map((key) => {
          const facet = facets[key];
          return (
            <section key={key} aria-labelledby={`facet-${key}`}>
              <SectionHeading id={`facet-${key}`}>{facet.title}</SectionHeading>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {/* Empty facets have no page (static export), so only link the ones with sports. */}
                {facetParams(key).map((id) => [id, facet.items[id]!] as const).map(([id, item]) => {
                  const count = getSportsBy(key, id).length;
                  return (
                    <li key={id}>
                      <Link
                        href={`/${facet.path}/${id}`}
                        className="group flex h-full flex-col gap-3 rounded-2xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-black/5"
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-display text-xl font-semibold">{item.label}</span>
                          <span className="text-xs text-muted-foreground">
                            {count} {count === 1 ? "sport" : "sports"}
                          </span>
                        </span>
                        <span className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {item.description}
                        </span>
                        <span className="mt-auto flex items-center gap-1 text-sm font-medium text-primary">
                          Browse{" "}
                          <ArrowRightIcon
                            className="size-4 transition-transform group-hover:translate-x-1"
                            aria-hidden
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Container>
  );
}
