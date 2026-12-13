import { z } from "zod";
import { categories, difficulties, keysOf, regions, tags } from "./taxonomy.ts";
import { authors } from "./site.ts";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use kebab-case");

export const sportSchema = z.object({
  title: z.string().min(2),
  slug,
  /** One-line hook for cards and the hero (no full stop), e.g. "Volleyball played with the feet". */
  tagline: z.string().min(10).max(90),
  aliases: z.array(z.string()).default([]),
  /** Answer-first definition shown above the fold and used by AI answer engines. */
  summary: z.string().min(120).max(480),
  /** Meta description, ~150–160 chars. */
  description: z.string().min(70).max(170),
  /** Optional search-result title; " | Sport 404" is appended, so keep it short. */
  seoTitle: z.string().min(15).max(52).optional(),
  category: z.enum(keysOf(categories)),
  /** Extra labels; a sport may carry several (e.g. summer-olympics + paralympics). */
  tags: z.array(z.enum(keysOf(tags))).default([]),
  region: z.enum(keysOf(regions)),
  difficulty: z.enum(keysOf(difficulties)),
  origin: z.object({ country: z.string(), year: z.string() }),
  players: z.string(),
  duration: z.string(),
  governingBody: z.string().optional(),
  equipment: z.array(z.object({ name: z.string(), note: z.string() })).min(1),
  wherePlayed: z.array(z.string()).min(1),
  events: z.array(z.object({ name: z.string(), place: z.string(), note: z.string() })).min(1),
  facts: z.array(z.string()).min(3),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(3),
  /** v2: "How to play in N steps", 3–6 imperative one-sentence steps (featured-snippet friendly). */
  quickGuide: z.array(z.string().min(15).max(220)).min(3).max(6).optional(),
  /** v2: the sport's own vocabulary, 4–8 terms. */
  glossary: z
    .array(z.object({ term: z.string(), definition: z.string().min(15) }))
    .min(3)
    .max(10)
    .optional(),
  /** v2: verified records, champions or notable people, 2–5 entries. */
  records: z
    .array(z.object({ title: z.string(), detail: z.string().min(15) }))
    .min(1)
    .max(6)
    .optional(),
  /** Optional: famous or legendary players, only with a source. */
  legends: z
    .array(z.object({ name: z.string(), country: z.string().optional(), era: z.string().optional(), note: z.string().min(15) }))
    .min(2)
    .max(6)
    .optional(),
  /** Optional: roll of honour of the main tournament, from its official site or Wikipedia. */
  champions: z
    .object({
      event: z.string(),
      checked: isoDate,
      source: z.url(),
      rows: z.array(z.object({ who: z.string(), detail: z.string() })).min(1).max(12),
    })
    .optional(),
  related: z.array(slug).max(4).default([]),
  /** Research sources, shown as "Sources & further reading". Never copy their wording. */
  sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
  /** Nudity, animal cruelty or degrading content: no ads are rendered on the page (AdSense policy). */
  mature: z.boolean().default(false),
  youtubeId: z.string().optional(),
  /** draft: dev only, never built for visitors. live: public; needs a real hero photo (public/photos/<slug>.webp). */
  status: z.enum(["draft", "live"]).default("draft"),
  featured: z.boolean().default(false),
  author: z.enum(keysOf(authors)),
  published: isoDate,
  updated: isoDate,
  imageAlt: z.string().min(10),
  keywords: z.array(z.string()).default([]),
});

export const postSchema = z.object({
  title: z.string().min(2),
  slug,
  summary: z.string().min(80).max(480),
  description: z.string().min(70).max(170),
  author: z.enum(keysOf(authors)),
  published: isoDate,
  updated: isoDate,
  sports: z.array(slug).default([]),
  keywords: z.array(z.string()).default([]),
});

/** One edition of a sport's flagship event. The URL has no year; next year the same file gets new dates. */
export const eventSchema = z.object({
  name: z.string().min(3),
  slug,
  sport: slug,
  seoTitle: z.string().min(15).max(52).optional(),
  place: z.string(),
  /** YYYY-MM-DD when the date is fixed by custom or announced; YYYY-MM when only the month is known. */
  date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, "Use YYYY-MM-DD or YYYY-MM"),
  end: isoDate.optional(),
  /** How the date is set, e.g. "Spring Bank Holiday, the last Monday in May". */
  dateNote: z.string().min(10),
  description: z.string().min(70).max(170),
  watch: z.string().min(20).optional(),
  enter: z.string().min(20).optional(),
  published: isoDate,
  updated: isoDate,
});

export type EventMeta = z.infer<typeof eventSchema>;
export type SportMeta = z.infer<typeof sportSchema>;
export type PostMeta = z.infer<typeof postSchema>;
