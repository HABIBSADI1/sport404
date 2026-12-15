import { t } from "./i18n.ts";
/**
 * Single source of truth for brand, URLs and navigation.
 * Rename the site or change the domain here (and in NEXT_PUBLIC_SITE_URL).
 */
function siteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  // Production falls back to the real domain so canonicals, sitemap and JSON-LD never say localhost.
  const fallback = process.env.NODE_ENV === "production" ? "https://sport404.com" : "http://localhost:3000";
  return (url || fallback).replace(/\/$/, "");
}

export const site = {
  name: "Sport 404",
  shortName: "Sport 404",
  // Formspree form ids (the part after formspree.io/f/). Empty = submissions are only logged.
  forms: { newsletter: "xnpvnbjw", contact: "xwlbpnvr" },
  tagline: "A field guide to the world's unusual sports",
  description:
    "Sport 404 explains obscure, unusual and rare sports from around the world: what they are, how they're played, where they came from and where you can try them.",
  url: siteUrl(),
  locale: "en_US",
  email: "support@sport404.com",
  // Accounts not created yet: fill these in once they exist (footer column, schema sameAs and twitter:site follow).
  twitter: undefined as string | undefined, // e.g. "@sport404"
  socials: [] as { label: string; href: string }[], // e.g. { label: "Instagram", href: "https://instagram.com/sport404" }
  nav: [
    { label: t("Sports"), href: "/sports" },
    { label: t("Explore"), href: "/explore" },
    { label: t("Guides"), href: "/blog" },
    { label: t("Events"), href: "/events" },
    { label: t("About"), href: "/about" },
  ],
} as const;

/** Authors referenced by `author` in content frontmatter. */
export const authors = {
  editorial: {
    name: "Sport 404 Editors",
    role: "Editorial team",
    bio: "We research lesser-known sports from governing-body rulebooks, federation records and first-hand accounts from players.",
    type: "Organization",
    url: "/about",
  },
  "habib-sadi": {
    name: "Habib Sadi",
    role: "Founder and editor",
    bio: "Habib Sadi founded Sport 404 and edits every guide on it. Each profile is compiled from organisers' rules, published results, federation records and local news, checked against the sources listed at the foot of the page, and updated when new results come in.",
    type: "Person",
    url: "/about/habib-sadi",
  },
} as const;

export type AuthorId = keyof typeof authors;

export const absoluteUrl = (path = "/") => `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
