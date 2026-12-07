# Writing a sport page: guide for writers and agents

Every sport is one file, `content/sports/<slug>.mdx`. The reference example is `content/sports/sepak-takraw.mdx`; copy its exact frontmatter shape. The page template renders Equipment, Where It's Played, Events, Facts, Video and FAQ from the frontmatter, so the MDX body holds only the long-form sections.

## Ground rules (non-negotiable)

1. **Research every sport before writing.** Use WebSearch/WebFetch. Start with the sport's page on topendsports.com (all are linked from https://www.topendsports.com/sport/unusual/list.htm) or rulesofsport.com (https://www.rulesofsport.com/weird-sports.html), then confirm with at least one more source: Wikipedia, an official event or federation site, or a reputable news report. List what you used in `sources` (1–4 entries, real URLs you actually opened).
2. **Original wording only.** Never copy or lightly paraphrase sentences from any source. Do not quote more than 15 words from anywhere. Write for a curious reader, in British English (colour, favourite, metres).
3. **Accuracy beats completeness.** Only state facts you found in a source. Do not invent dates, names, records, prize amounts, distances, rules or event names. If a detail is unknown, leave it out or describe it generally ("rules vary between events"). Omit `governingBody` if there isn't one. Every `events` entry must be a real, named event, festival or championship.
4. **Thin novelty contests still get honest pages.** Explain what the contest is, where and why it happens, how it is judged and what makes it notable. Do not pad with made-up detail.
5. **Sensitive topics.** Set `mature: true` for nudity events, animal cruelty or blood sports (e.g. goose pulling, ferret legging) and degrading contests (dwarf throwing). Write those neutrally and factually, with no sexual content, and cover bans, controversy and welfare or safety concerns. Also mention welfare or safety issues for any animal or dangerous sport.

## Frontmatter fields

| Field                  | Rule                                                                                                                                                                                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                | Common English name, e.g. `Cheese Rolling`                                                                                                                                                                                                                        |
| `slug`                 | Exactly the slug you were assigned (must equal the filename)                                                                                                                                                                                                      |
| `tagline`              | One-line hook, 10–90 characters, no full stop, e.g. `Chasing a 4 kg cheese down a near-vertical hill`                                                                                                                                                             |
| `aliases`              | Other names, `[]` if none                                                                                                                                                                                                                                         |
| `summary`              | 50–80 words, starts with "<Title> is …", answers "what is it?" on its own (use `>-` block style)                                                                                                                                                                  |
| `description`          | Meta description, 120–160 characters, natural, includes the sport name                                                                                                                                                                                            |
| `category`             | One of: `ball-games`, `stick-and-ball`, `folk-football`, `combat-and-contact`, `water`, `wheels`, `equestrian`, `animal-sports`, `racing`, `throwing`, `strength-and-endurance`, `extreme`, `contests-and-challenges`, `festivals-and-games`, `olympic`, `hybrid` |
| `region`               | The heartland today: `asia`, `europe`, `americas`, `oceania`, `africa`, `worldwide`                                                                                                                                                                               |
| `difficulty`           | `beginner`, `intermediate` or `advanced` (for a newcomer to take part)                                                                                                                                                                                            |
| `origin`               | `{ country: "...", year: "..." }`; year may be approximate, e.g. `"c. 1800s"` or `"Unknown"`                                                                                                                                                                      |
| `players`, `duration`  | Short strings, e.g. `"Individual"` or `"Two teams of 7"`, `"Under a minute per run"`                                                                                                                                                                              |
| `governingBody`        | Optional; only if a real organising body exists                                                                                                                                                                                                                   |
| `equipment`            | 1–5 items `{ name, note }`; use `{ name: "None", note: "..." }` if nothing is needed                                                                                                                                                                              |
| `wherePlayed`          | 2–5 bullet strings                                                                                                                                                                                                                                                |
| `events`               | 1–4 `{ name, place, note }`, all real                                                                                                                                                                                                                             |
| `facts`                | 3–5 surprising, verified facts, one sentence each                                                                                                                                                                                                                 |
| `faqs`                 | 3–5 `{ q, a }`. Questions people actually search: "What are the rules of X?", "Where can I try X?", "Is X dangerous?" Answers are 1–3 sentences                                                                                                                   |
| `related`              | 2–4 slugs from `content/roster.json` (never your own slug); mix in a sport from another batch                                                                                                                                                                     |
| `sources`              | 1–4 `{ title, url }`                                                                                                                                                                                                                                              |
| `mature`               | `true` only per rule 5, otherwise omit                                                                                                                                                                                                                            |
| `featured`             | `false`                                                                                                                                                                                                                                                           |
| `author`               | `editorial`                                                                                                                                                                                                                                                       |
| `published`, `updated` | `2026-11-23`                                                                                                                                                                                                                                                      |
| `imageAlt`             | Describes a stylised illustration of the sport, e.g. `Stylised illustration of a wheel of cheese bouncing down a steep grassy hill`                                                                                                                               |
| `keywords`             | 3–6, e.g. `[cheese rolling rules, what is cheese rolling, coopers hill cheese rolling]`                                                                                                                                                                           |

YAML tips: quote any string containing `: ` or starting with a quote or special character. Use `>-` for `summary`.

## Body (450–900 words)

```
## History & Origin
…2–4 paragraphs; optional ### subsections…

## Rules & How to Play
…### subsections such as ### The course, ### Scoring, ### Judging, ### Safety rules…

## (optional third section) e.g. ## Tactics & Skills, ## Controversy & Bans, ## How to Take Part
```

- Do not repeat the template's sections (Equipment, Where It's Played, Events, Facts, FAQ, Video).
- Never use the characters `<` or `{` in body text, because MDX treats them as code. Write "less than" instead.
- Links to other sports on the site use `/sports/<slug>` (only slugs in the roster).

## Checking your work

Run `pnpm content:check <slug> <slug> …` and fix every error until all pass. Do **not** run `pnpm build` or `pnpm dev` (other writers share the `.next` folder), and do not edit any file outside your assigned `content/sports/*.mdx` files.

---

# Version 2: the upgraded page standard

V2 makes every page the best single answer on the web for its sport. All the ground rules above still apply (research, original wording, verified facts only, real sources, the `mature` rule). Check with `pnpm content:check --v2 <slugs>`.

## What changes

| Item         | v2 requirement                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Body         | **900–1,600 words** and **at least 4 H2 sections**, always including `## History & Origin`, `## Rules & How to Play` and `## How to Try It`                                  |
| `quickGuide` | 3–6 steps, one imperative sentence each ("Line up at the top of the hill and wait for the cheese to be released."). Together they let a newcomer picture a full game or run. |
| `glossary`   | 4–8 `{ term, definition }`: the sport's own vocabulary (positions, moves, equipment names, local words), 1–2 sentences each                                                  |
| `records`    | Optional, 2–5 `{ title, detail }`: verified records, famous champions, notable people, or record crowds. Only with a source; omit the field entirely rather than guess       |
| `facts`      | 5–6                                                                                                                                                                          |
| `faqs`       | 5–7, matching real searches: "Is X dangerous?", "Can anyone enter X?", "How do you win X?", "When is X held?", "How much does it cost?"                                      |
| `sources`    | 2–5, at least one independent of topendsports/rulesofsport                                                                                                                   |
| `updated`    | `2026-11-24`                                                                                                                                                                 |

## Body structure (adapt headings to the sport)

1. `## History & Origin`: origins, how and why it began, key dates and turning points, how it spread or changed, and where it stands today. Use ### subsections for eras.
2. `## Rules & How to Play`: field, course or arena; teams and roles; how a game, heat or round runs; scoring or judging; fouls and penalties. Use ### for each.
3. **A third section that fits the sport**, such as `## Tactics & Skills`, `## Judging & Technique`, `## The Culture`, `## Controversy & Safety` or `## Famous Moments`. Explain what separates good competitors from beginners, or why the event matters to its community.
4. `## How to Try It`: where newcomers can actually take part (clubs, open entries, festivals, schools), what to wear or bring, rough costs if known, physical demands and safety. Be honest if spectating is the only realistic option.

## Writing quality bar

- **Open strong.** The first paragraph of each section should give the reader the key point immediately, then the detail.
- **Be specific.** Use real names, places, dates, measurements and numbers wherever sources support them. Avoid empty phrases such as "a unique experience", "truly fascinating" or "something for everyone".
- **Stay concrete.** Describe what you would see, hear and do at the event.
- **Vary rhythm.** Mix short sentences with longer ones and avoid repeating the same paragraph shape.
- **Link internally.** Add 2–4 links to related sports as `/sports/<slug>`, only for slugs in the roster.
- **Never pad.** If verified material runs out, finish the page with practical, clearly general advice (safety, preparation) rather than invented detail.
