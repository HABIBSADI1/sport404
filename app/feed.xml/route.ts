import { getAllEvents, getAllPosts, getAllSports } from "@/lib/content";
import { absoluteUrl, site } from "@/lib/site";

// RSS of the newest go-lives, built from content so new pages are discovered without waiting for a sitemap recrawl.
export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = [
    ...getAllSports().map((s) => ({ ...s, path: `/sports/${s.slug}` })),
    ...getAllPosts().map((p) => ({ ...p, path: `/blog/${p.slug}` })),
    ...getAllEvents().map((e) => ({ title: `${e.name} ${e.date.slice(0, 4)}`, summary: e.description, published: e.published, path: `/events/${e.slug}` })),
  ]
    .sort((a, b) => b.published.localeCompare(a.published))
    .slice(0, 30);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(site.name)}</title>
<link>${site.url}</link>
<description>${esc(site.description)}</description>
<language>en</language>
<atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml"/>
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${absoluteUrl(i.path)}</link>
<guid isPermaLink="true">${absoluteUrl(i.path)}</guid>
<pubDate>${new Date(i.published).toUTCString()}</pubDate>
<description>${esc(i.summary.replace(/\s+/g, " ").trim())}</description>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
