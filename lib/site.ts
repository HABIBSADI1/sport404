import { t } from "./i18n.ts";
/**
 * Single source of truth for brand, URLs and navigation.
 * Rename the site or change the domain here (and in NEXT_PUBLIC_SITE_URL).
 */
function siteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  // A production build without this would ship localhost canonicals, sitemap and JSON-LD.
  if (!url && process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL must be set for production builds (see .env.example).");
  }
  return (url ?? "http://localhost:3000").replace(/\/$/, "");
}

export const site = {
  name: "Sport 404",
  shortName: "Sport 404",
  tagline: "A field guide to the world's unusual sports",
  description:
    "Sport 404 explains obscure, unusual and rare sports from around the world: what they are, how they're played, where they came from and where you can try them.",
  url: siteUrl(),
  locale: "en_US",
  email: "hello@example.com",
  twitter: "@sport404",
  socials: [
    { label: "X (Twitter)", href: "https://x.com/sport404" },
    { label: "Instagram", href: "https://instagram.com/sport404" },
    { label: "YouTube", href: "https://youtube.com/@sport404" },
  ],
  nav: [
    { label: t("Sports"), href: "/sports" },
    { label: t("Explore"), href: "/explore" },
    { label: t("Guides"), href: "/blog" },
    { label: t("About"), href: "/about" },
  ],
} as const;

/** Authors referenced by `author` in content frontmatter. */
export const authors = {
  editorial: {
    name: "Sport 404 Editors",
    role: "Editorial team",
    bio: "We research lesser-known sports from governing-body rulebooks, federation records and first-hand accounts from players.",
  },
} as const;

export type AuthorId = keyof typeof authors;

export const absoluteUrl = (path = "/") => `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
