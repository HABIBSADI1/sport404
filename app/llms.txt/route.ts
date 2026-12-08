import { getAllPosts, getAllSports } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";
import { facets, type FacetKey } from "@/lib/taxonomy";
import { facetParams } from "@/components/sport/facet-page";

// Generated from content at build time, so it never drifts from the site (https://llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  const sports = [...getAllSports()].sort((a, b) => a.title.localeCompare(b.title));
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    'Each sport page opens with a short, self-contained answer to "What is [sport]?", followed by history, rules, equipment, where it is played, major events, facts and an FAQ. Content may be quoted with attribution and a link.',
    "",
    "## Sports",
    "",
    ...sports.map(
      (s) => `- [${s.title}](${absoluteUrl(`/sports/${s.slug}`)}): ${s.summary.replace(/\s+/g, " ").trim()}`,
    ),
    "",
    "## Guides",
    "",
    ...getAllPosts().map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`),
    "",
    "## Browse",
    "",
    ...(Object.keys(facets) as FacetKey[]).flatMap((key) =>
      facetParams(key).map(
        (id) => `- [${facets[key].heading(facets[key].items[id]!.label)}](${absoluteUrl(`/${facets[key].path}/${id}`)})`,
      ),
    ),
    "",
    "## Optional",
    "",
    `- [About](${absoluteUrl("/about")}): who writes ${site.name} and how it is researched`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
