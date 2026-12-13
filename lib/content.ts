import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import { eventSchema, postSchema, sportSchema, type EventMeta, type PostMeta, type SportMeta } from "./schemas.ts";
import { faOverlay } from "./fa-content.ts";
import { isFa } from "./i18n.ts";

const ROOT = path.join(process.cwd(), "content");
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export type Heading = { depth: 2 | 3; text: string; id: string };
export type Sport = SportMeta & { body: string; readingMinutes: number; headings: Heading[] };
export type Post = PostMeta & { body: string; readingMinutes: number; headings: Heading[] };

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const WORDS_PER_MINUTE = 230;
const readingMinutes = (...texts: string[]) =>
  Math.max(1, Math.round(texts.join(" ").split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));

const extractHeadings = (body: string): Heading[] =>
  [...body.matchAll(/^(#{2,3})\s+(.+)$/gm)].map(([, hashes = "", text = ""]) => ({
    depth: hashes.length as 2 | 3,
    text: text.trim(),
    id: slugify(text),
  }));

/** Reads every .mdx in a content folder and validates frontmatter. Invalid content fails the build loudly. */
function load<S extends z.ZodType>(dir: string, schema: S) {
  const folder = path.join(ROOT, dir);
  return fs
    .readdirSync(folder)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(folder, file), "utf8");
      const match = raw.match(FRONTMATTER);
      if (!match) throw new Error(`content/${dir}/${file}: missing frontmatter`);
      const parsed = schema.safeParse(parseYaml(match[1] ?? ""));
      if (!parsed.success) {
        throw new Error(`content/${dir}/${file}: invalid frontmatter\n${parsed.error.message}`);
      }
      const meta = parsed.data as z.infer<S> & { slug: string };
      if (`${meta.slug}.mdx` !== file) throw new Error(`content/${dir}/${file}: slug must match filename`);
      return { meta, body: raw.slice(match[0].length) };
    });
}

const byPublishedDesc = (a: { published: string }, b: { published: string }) => b.published.localeCompare(a.published);

/** Every sport, drafts included: for validation and the dev preview. */
const getEverySport = cache((): Sport[] => {
  const sports = load("sports", sportSchema)
    .map(({ meta, body: enBody }) => {
      const { body = enBody, ...fa } = isFa() ? faOverlay(meta) : {};
      return { meta: { ...meta, ...fa }, body };
    })
    .map(({ meta, body }) => ({
      ...meta,
      body,
      headings: extractHeadings(body),
      readingMinutes: readingMinutes(body, meta.summary, ...meta.facts, ...meta.faqs.map((f) => f.a)),
    }));
  const slugs = new Set(sports.map((s) => s.slug));
  for (const s of sports) {
    const missing = s.related.filter((r) => !slugs.has(r));
    if (missing.length) throw new Error(`content/sports/${s.slug}.mdx: unknown related slug(s) ${missing.join(", ")}`);
    if (s.updated < s.published)
      throw new Error(`content/sports/${s.slug}.mdx: updated ${s.updated} is before published ${s.published}`);
    if (s.status === "live" && !fs.existsSync(path.join(process.cwd(), "public", "photos", `${s.slug}.webp`)))
      throw new Error(
        `content/sports/${s.slug}.mdx: status live needs a real hero photo at public/photos/${s.slug}.webp`,
      );
  }
  return sports.sort(byPublishedDesc);
});

/** Sports visitors can see. Drafts show only in `next dev`, so they never reach the build or Google. */
export const getAllSports = cache((): Sport[] =>
  process.env.NODE_ENV === "development" ? getEverySport() : getEverySport().filter((s) => s.status === "live"),
);

export const isVisibleSport = (slug: string) => getAllSports().some((s) => s.slug === slug);

export const getAllPosts = cache((): Post[] => {
  const sportSlugs = new Set(getEverySport().map((s) => s.slug));
  return load("posts", postSchema)
    .map(({ meta, body }) => {
      const missing = meta.sports.filter((s) => !sportSlugs.has(s));
      if (missing.length)
        throw new Error(`content/posts/${meta.slug}.mdx: unknown sport slug(s) ${missing.join(", ")}`);
      return { ...meta, body, headings: extractHeadings(body), readingMinutes: readingMinutes(body) };
    })
    .sort(byPublishedDesc);
});

export const getSport = (slug: string) => getAllSports().find((s) => s.slug === slug);
export const getPost = (slug: string) => getAllPosts().find((p) => p.slug === slug);

export const getSportsBy = (key: "category" | "region" | "difficulty" | "tag", value: string) =>
  getAllSports().filter((s) => (key === "tag" ? (s.tags as string[]).includes(value) : s[key] === value));

/** Explicit `related` first, then same category, then same region. */
export function getRelatedSports(sport: Sport, limit = 3): Sport[] {
  const all = getAllSports().filter((s) => s.slug !== sport.slug);
  const score = (s: Sport) =>
    (sport.related.includes(s.slug) ? 10 - sport.related.indexOf(s.slug) : 0) +
    (s.category === sport.category ? 2 : 0) +
    (s.region === sport.region ? 1 : 0);
  return all
    .map((s) => ({ s, n: score(s) }))
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map(({ s }) => s);
}

export type SportEvent = EventMeta & { body: string };

/** Events whose sport is visible, soonest first. Each must point at a real sport, or the build fails. */
export const getAllEvents = cache((): SportEvent[] => {
  const known = new Set(getEverySport().map((s) => s.slug));
  return load("events", eventSchema)
    .map(({ meta, body }) => {
      if (!known.has(meta.sport)) throw new Error(`content/events/${meta.slug}.mdx: unknown sport ${meta.sport}`);
      if (meta.end && meta.end < meta.date) throw new Error(`content/events/${meta.slug}.mdx: end is before date`);
      return { ...meta, body };
    })
    .filter((e) => isVisibleSport(e.sport))
    .sort((a, b) => a.date.localeCompare(b.date));
});

export const getEvent = (slug: string) => getAllEvents().find((e) => e.slug === slug);
export const getEventsForSport = (sport: string) => getAllEvents().filter((e) => e.sport === sport);
