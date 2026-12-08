---
name: finalize-sport
description: Finish one sport page for publication — rewrite its text in a natural human voice, give it real photos, run the checks, and switch it from draft to live. Use when the user says "finalize", "publish" or "make live" for a sport, or asks for human-sounding, non-AI-sounding sport copy.
---

# Finalize a sport page

One sport per run. A page goes live only when every step below passes. Drafts are visible in `pnpm dev` only and never reach the build, the sitemap or Google, so there is no rush: a few excellent live pages index better than many thin ones.

The goal is not "text that fools an AI detector". Google does not penalise text for how it was written; it demotes pages that are thin, generic, copied or mass-produced. So the target is a page that is **specific, sourced, original and useful**, and that reads like a knowledgeable person wrote it. Natural voice follows from that.

## 1. Read before writing

- Read `docs/CONTENT_GUIDE.md` in full (ground rules, fields, body structure, quality bar). It is the contract.
- Read the current `content/sports/<slug>.mdx`, and the Persian copy `review-fa/<slug>.md` if the user wants to discuss it.
- Re-open the sources listed in its `sources` and find at least one more (official event or federation site, local news, Wikipedia). Note facts with where they came from. Never copy or closely paraphrase a source; never quote more than 15 words.

## 2. Write in a human voice

Load the `stop-slop` skill and follow it. On top of it, for this site:

- **Lead with the concrete thing.** First sentence of each section: who does what, where, when. No warm-up ("In the world of…", "Have you ever wondered…").
- **Specific beats impressive.** Names, places, years, distances, scores, prize amounts — only when a source supports them. If unknown, say so plainly ("dates vary by village") rather than inventing.
- **Vary rhythm on purpose.** Mix a short sentence with a long one. Do not give every paragraph the same three-sentence shape. Do not end paragraphs with a tidy moral.
- **Banned habits:** "not just X, but Y"; rule-of-three lists used for rhythm; "whether you're… or…"; "truly", "unique", "fascinating", "vibrant", "rich history", "testament to", "delve", "tapestry", "embark", "a must"; em-dash chains; rhetorical questions as transitions; closing summaries that repeat the section.
- **Opinions are allowed when earned.** A dry aside or a clear judgement ("the rules are simpler than they look") reads human; hedging every line does not.
- **British English**, as the guide says. Keep hedges the sources require ("reports differ").
- Optional `champions` (roll of honour of the main tournament, with `checked` date and `source`) and `legends` (2–6 famous players, each sourced). Fill them only from an official site, Wikipedia or reputable press; if nothing solid turns up, leave them out and the sections stay hidden.
- Add 2–4 internal links to related **live** sports (`/sports/<slug>`). Links to drafts render as plain text automatically.

## 3. Real photos (no vector art, no watermarks)

Photos come only from Wikimedia Commons with a free licence (PD, CC0, CC BY, CC BY-SA) and a named author. Reject any image with a watermark, logo, caption text, brand or franchise costume, crude graffiti, an identifiable child as the subject, or anything a family-friendly ad network would not accept.

1. `pnpm art:refs candidates <slug>` → look at `art-refs/_cand/<slug>/sheet.jpg` (rows = scenes, numbered candidates).
2. Write `art-refs/_picks/<slug>.json`: `{"1":{"pick":2,"note":""},...}` (`0` = none). Scene 1 is the hero and is required to go live.
3. `pnpm art:refs finalize <slug>` then `pnpm art:publish <slug>`.
4. **Open every published file in `public/photos/` and look at it.** If it fails the rules above, move it to `art-refs/_rejected/`, set that pick to 0 and republish.
5. Make `imageAlt` describe what the hero photo actually shows.

Never use images from `D:\spooooooort` that came from Bing (`000001.jpg`…): source and licence unknown means copyrighted. Its `wiki_*` files are usable only after their licence and author are recovered (see `pnpm photos:recover` once it exists) and they pass the same review.

## 4. Checks

All must pass, with nothing flagged for this slug:

```
pnpm content:check --v2
pnpm voice:check
pnpm overlap:check
pnpm typecheck
```

Read the flagged sentences, rewrite them, re-run. Do not tune the text to the checker; fix what it points at.

## 5. Go live

- Set `status: live` and set both `published` and `updated` to today in the frontmatter. `published` is the go-live date, not when the draft was written: it drives the Article schema, the RSS feed and the homepage "Recently added" list. Equal dates on day one are correct; the page shows "Updated" only once they differ.
- Later edits to a live page: bump `updated` only, and only for a real content change (text, facts, photos), never for formatting or bulk script runs. Never change `published` again. `pnpm content:check` fails if `updated` is before `published`. The build refuses `live` without `public/photos/<slug>.webp`.
- `pnpm build`, then open the page in `pnpm start` (production = English) and look at it: hero photo, credits line, no broken links.
- Report to the user in Persian: what changed, which photos were used (author + licence), and anything left unverified.
