# Sport 404

An editorial site about unusual, obscure and rare sports, built for SEO and GEO (AI answer engines) and ready for monetization.

**Stack:** Next.js 16 (App Router, fully static), TypeScript (strict), Tailwind CSS v4, shadcn-style components (Radix), MDX + Zod content layer, Motion, next-themes.

## Quick start

```bash
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_SITE_URL at minimum
pnpm dev                     # http://localhost:3000
```

| Script                         | What it does                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `pnpm build` / `pnpm start`    | Production build (every page is prerendered) and serve                          |
| `pnpm lint` / `pnpm typecheck` | ESLint (Next core-web-vitals + TS) and `tsc --noEmit`                           |
| `pnpm test`                    | Assertion tests for the search scorer                                           |
| `pnpm content:check [slug…]`   | Validate sport MDX (schema, roster, length) without a build                     |
| `pnpm art`                     | Generate poster art for sports without hand-made SVGs (runs before every build) |
| `pnpm format`                  | Prettier with Tailwind class sorting                                            |

## Project structure

```
app/            routes, sitemap.ts, robots.ts, llms.txt/, ads.txt/, OG images, server actions
components/     layout/ (header, footer, nav), sport/ (cards, sections, explorer), ui/ (shadcn-style)
content/        sports/*.mdx and posts/*.mdx: frontmatter is validated by Zod at build time
lib/            site.ts (brand config), content.ts (loader), schemas.ts, taxonomy.ts, seo.ts (metadata + JSON-LD)
public/photos/  real photos (hero <slug>.webp, gallery <slug>-N.webp) + credits.json
```

Full writing rules (research, sourcing, `mature` flag): `docs/CONTENT_GUIDE.md`. Every slug must be listed in `content/roster.json`.

## Adding a sport

1. Create `content/sports/<slug>.mdx`. The filename must equal `slug`. Copy an existing file as a template.
2. Fill in the frontmatter. `summary` is the answer-first definition (one short paragraph). `category`, `region` and `difficulty` must be keys from `lib/taxonomy.ts`. `related` must list existing slugs.
3. Write the body with `## History & Origin` and `## Rules & How to Play` (with `###` subsections). The template renders equipment, venues, events, facts, video and FAQ from the frontmatter.
4. Add a real hero photo via `pnpm art:refs` → `finalize` → `pnpm art:publish`, then set `status: live`.
5. Run `pnpm build`. Invalid frontmatter fails the build with a clear message.

The sitemap, llms.txt, search, facet pages and related links all update automatically.

## SEO / GEO

- `buildMetadata()` in `lib/seo.ts` sets the title, description, canonical, Open Graph and Twitter card for every route.
- JSON-LD: Organization and WebSite (every page), plus Article, FAQPage and BreadcrumbList (sport pages) and ItemList (listings).
- `robots.txt` explicitly allows the major AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended and others).
- `/llms.txt` is generated from content. `/search` is `noindex` and kept out of the sitemap. Facet pages with no sports are `noindex`.

## Monetization and analytics (all env-driven)

- `NEXT_PUBLIC_ADSENSE_CLIENT` turns on `<AdSlot>` placements, which reserve their height to avoid CLS, and `/ads.txt`.
- `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` load their scripts only when set.

## Before launch

- [ ] Rename the brand and set the domain in `lib/site.ts` and `NEXT_PUBLIC_SITE_URL`. Replace the social handles and the email address.
- [ ] Connect an email provider in `app/actions.ts`. The newsletter and contact forms currently only log submissions.
- [ ] Have the privacy policy and terms reviewed, and add a consent banner if you serve EU/UK visitors with ads or GA.
- [ ] Add real author profiles (E-E-A-T) and `youtubeId`s for the sport videos.
- [ ] Fact-check content against primary sources before publishing.

## Images

House illustration style, prompts and workflow: `docs/IMAGE_STYLE.md`. Per-sport prompts: `pnpm art:prompts <slug>` (or `--all`), then drop generated images in `art-inbox/` and run `pnpm art:convert`. Photos live in `public/photos/` (`<slug>.webp` hero, `<slug>-2…4.webp` gallery).
