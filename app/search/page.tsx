import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { SearchResults } from "@/components/search-results";
import { getAllPosts, getAllSports } from "@/lib/content";
import type { SearchDoc } from "@/lib/search";
import { buildMetadata } from "@/lib/seo";
import { categories, difficulties, regions } from "@/lib/taxonomy";

export const metadata = buildMetadata({
  title: "Search",
  description: "Search every unusual sport and guide on the site.",
  path: "/search",
  noindex: true, // results pages are thin and endless; keep them out of the index
});

export default function SearchPage() {
  const docs: SearchDoc[] = [
    ...getAllSports().map((s) => ({
      type: "sport" as const,
      slug: s.slug,
      href: `/sports/${s.slug}`,
      title: s.title,
      summary: s.summary,
      aliases: s.aliases,
      tags: [
        categories[s.category].label,
        regions[s.region].label,
        difficulties[s.difficulty].label,
        s.origin.country,
        ...s.keywords,
      ],
    })),
    ...getAllPosts().map((p) => ({
      type: "guide" as const,
      slug: p.slug,
      href: `/blog/${p.slug}`,
      title: p.title,
      summary: p.summary,
      aliases: [],
      tags: p.keywords,
    })),
  ];
  return (
    <Container className="max-w-3xl pt-12">
      <h1 className="mb-8 text-4xl font-semibold sm:text-5xl">Search</h1>
      <Suspense fallback={<div className="h-14 rounded-2xl border bg-card" />}>
        <SearchResults docs={docs} />
      </Suspense>
    </Container>
  );
}
