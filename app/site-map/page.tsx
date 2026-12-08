import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { facetParams } from "@/components/sport/facet-page";
import { getAllPosts, getAllSports } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { facets, type FacetKey } from "@/lib/taxonomy";

export const metadata = buildMetadata({
  title: "Sitemap",
  description: "Every page on the site: all unusual sports, categories, regions, difficulty levels and guides.",
  path: "/site-map",
});

export default function HtmlSitemapPage() {
  return (
    <PageShell title="Sitemap" path="/site-map">
      <h2>Sports</h2>
      <ul>
        {[...getAllSports()]
          .sort((a, b) => a.title.localeCompare(b.title))
          .map((s) => (
            <li key={s.slug}>
              <Link href={`/sports/${s.slug}`}>{s.title}</Link>
            </li>
          ))}
      </ul>
      {(Object.keys(facets) as FacetKey[]).map((key) => (
        <section key={key}>
          <h2>{facets[key].title}</h2>
          <ul>
            {facetParams(key).map((id) => (
              <li key={id}>
                <Link href={`/${facets[key].path}/${id}`}>{facets[key].items[id]!.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Guides</h2>
      <ul>
        {getAllPosts().map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`}>{p.title}</Link>
          </li>
        ))}
      </ul>
      <h2>Site</h2>
      <ul>
        {[
          ["About", "/about"],
          ["Contact", "/contact"],
          ["Privacy policy", "/privacy"],
          ["Terms of use", "/terms"],
        ].map(([label, href]) => (
          <li key={href}>
            <Link href={href!}>{label}</Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
