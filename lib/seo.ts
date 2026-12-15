import type { Metadata } from "next";
import { absoluteUrl, authors, site } from "./site";
import type { Post, Sport } from "./content";

type MetaInput = {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  type?: "website" | "article";
  published?: string;
  updated?: string;
  noindex?: boolean;
  /** Path of a raster OG image; defaults to the site-wide card. */
  image?: string;
};

/** Builds consistent metadata (canonical, OG, Twitter) for any route. */
export function buildMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  published,
  updated,
  noindex,
  image = "/opengraph-image",
}: MetaInput): Metadata {
  const url = absoluteUrl(path);
  return {
    // Drop the " | Sport 404" suffix (layout template) when it would push the title past ~60 chars and get it cut in results.
    title: `${title} | ${site.name}`.length > 60 ? { absolute: title } : title,
    description,
    keywords: keywords ? [...keywords] : undefined,
    // Page-level `alternates` replaces the layout's, so the feed link lives here.
    alternates: { canonical: url, types: { "application/rss+xml": [{ url: absoluteUrl("/feed.xml"), title: site.name }] } },
    // Always set: a `robots` key (even undefined) replaces the layout's, which dropped max-image-preview site-wide.
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: site.locale,
      // Explicit images override file-based opengraph-image routes, so pages with their own card pass `image`.
      images: [{ url: absoluteUrl(image), width: 1200, height: 630, alt: title }],
      ...(type === "article" ? { publishedTime: published, modifiedTime: updated } : {}),
    },
    twitter: { card: "summary_large_image", title, description, site: site.twitter },
  };
}

// ---------- JSON-LD builders ----------

const orgRef = { "@id": `${site.url}/#organization` };

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: absoluteUrl("/icon.svg"),
  sameAs: site.socials.map((s) => s.href),
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: site.name,
  url: site.url,
  description: site.description,
  inLanguage: "en",
  publisher: orgRef,
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${site.url}/search?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.href),
  })),
});

export const articleLd = (doc: Sport | Post, path: string, ...images: string[]) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: doc.title,
  description: doc.description,
  abstract: doc.summary,
  image: images.map(absoluteUrl),
  datePublished: doc.published,
  dateModified: doc.updated,
  inLanguage: "en",
  author: {
    "@type": authors[doc.author].type,
    name: authors[doc.author].name,
    url: absoluteUrl(authors[doc.author].url),
  },
  publisher: orgRef,
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
  keywords: doc.keywords.join(", "),
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

export const itemListLd = (items: { name: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: absoluteUrl(item.href),
    name: item.name,
  })),
});

/** schema.org SportsEvent. Only for full dates: Google treats a guessed day as wrong data. */
export const eventLd = (e: { name: string; date: string; end?: string; place: string; description: string; slug: string }, image?: string) => ({
  "@context": "https://schema.org",
  "@type": "SportsEvent",
  name: `${e.name} ${e.date.slice(0, 4)}`,
  startDate: e.date,
  endDate: e.end ?? e.date,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: { "@type": "Place", name: e.place.split(",")[0], address: e.place },
  description: e.description,
  url: absoluteUrl(`/events/${e.slug}`),
  ...(image ? { image: [absoluteUrl(image)] } : {}),
});
