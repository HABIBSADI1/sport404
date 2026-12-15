import type { MetadataRoute } from "next";
import { getAllEvents, getAllPosts, getAllSports, getSportsBy } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { facets, MIN_INDEXED, type FacetKey } from "@/lib/taxonomy";

export default function sitemap(): MetadataRoute.Sitemap {
  const sports = getAllSports();
  const posts = getAllPosts();
  const latest = [...sports, ...posts]
    .map((d) => d.updated)
    .sort()
    .at(-1);

  const staticPages = [
    "/",
    "/sports",
    "/explore",
    "/sports-by-country",
    "/events",
    "/blog",
    "/about",
    "/about/habib-sadi",
    "/contact",
    "/privacy",
    "/terms",
    "/site-map",
  ].map((path) => ({
    url: absoluteUrl(path),
    lastModified: ["/", "/sports", "/explore", "/sports-by-country", "/events", "/blog"].includes(path) ? latest : undefined,
    priority: path === "/" ? 1 : 0.6,
  }));

  // Only facets with enough sports are listed; thinner ones are noindex.
  const facetPages = (Object.keys(facets) as FacetKey[]).flatMap((key) =>
    Object.keys(facets[key].items)
      .filter((id) => getSportsBy(key, id).length >= MIN_INDEXED)
      .map((id) => ({ url: absoluteUrl(`/${facets[key].path}/${id}`), lastModified: latest, priority: 0.7 })),
  );

  return [
    ...staticPages,
    ...sports.map((s) => ({ url: absoluteUrl(`/sports/${s.slug}`), lastModified: s.updated, priority: 0.9 })),
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updated, priority: 0.7 })),
    ...getAllEvents().map((e) => ({ url: absoluteUrl(`/events/${e.slug}`), lastModified: e.updated, priority: 0.7 })),
    ...facetPages,
  ];
}

export const dynamic = "force-static";
