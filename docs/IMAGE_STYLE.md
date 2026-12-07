# Sport 404: house illustration style and image workflow

Goal: every sport gets 3–4 original illustrations that look like the work of one illustrator. The sport changes; the **hand, palette, line, characters and mood never do**. Real photos are used only as _content references_ (pose, equipment, setting), never as the look.

## The look in one sentence

Hand-inked monoline editorial illustration: confident charcoal outlines, flat paper-and-ink colour with one accent, light risograph grain, friendly simplified characters caught mid-action, lots of breathing space.

## Locked style rules (do not vary between sports)

| Element     | Rule                                                                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Line        | One uniform, confident outline in charcoal `#1F1C18`, medium weight, slightly imperfect hand-inked edges. No variable-width calligraphic strokes.                                                            |
| Colour      | Flat fills only. Paper `#F4EFE6` background, charcoal ink, vermilion `#D9481C` for the key object or action, plus **one category accent** (table below). Maximum 4 colours in total.                         |
| Texture     | Subtle risograph grain and a few halftone dots in shadow areas. No gradients, no soft shadows, no glossy light, no 3D, no photorealism.                                                                      |
| Characters  | Simplified, friendly, slightly caricatured: big hands and feet, small dot eyes, no detailed faces, varied body types, ages and skin tones. Clear silhouettes, always mid-action, never posed for the camera. |
| Props       | Drawn accurately (shape and proportions of the real equipment) but simplified into clean shapes.                                                                                                             |
| Setting     | Minimal: 3–5 line elements for place (a hill, a pool edge, a barn, a stadium wall). Generous empty paper space.                                                                                              |
| Composition | 3:2 landscape. Main subject inside the central 80% (the site crops the edges).                                                                                                                               |
| Never       | Text, letters, numbers, logos, watermarks, frames or borders, photographic faces, realistic blood or injury, nudity.                                                                                         |

## The cast (recurring characters)

Faces are never realistic and never real people. Every sport is played by the same small cast of cute cartoon people, so the site feels like one comic world:

| Character | Look                                | Personality               |
| --------- | ----------------------------------- | ------------------------- |
| **Pip**   | Small, round head, vermilion beanie | Always in the thick of it |
| **Moss**  | Tall and lanky, round glasses       | Calm, observant           |
| **Dot**   | Short, big ponytail                 | Fearless                  |
| **Bram**  | Broad and strong, bushy moustache   | Gentle giant              |

Plus background villagers and spectators in the same bean-shaped style, with varied ages and skin tones. Bodies are rounded, heads big, eyes tiny dots, a small smile line, optional blush circles.

## Famous scenes (not famous photos)

Each sport has four **iconic scenes** in `art-scenes/<slug>.json` (checked by `pnpm scenes:check`): the hero scene, a key action, a famous moment and an equipment or atmosphere plate. We recreate the _scene_, never one specific photograph, and never real people or their likenesses. Brands, logos and trademarks (for example a film franchise or a sponsor) are described generically.

Free reference photos come from Wikimedia Commons and are chosen by LOOKING at them, so that each one can be restyled with the people in the photo turned into cast characters:

1. `pnpm art:refs candidates <slug …|--all>` collects 4 candidates per scene and builds a numbered contact sheet `art-refs/_cand/<slug>/sheet.jpg` (rows S1 to S4, columns 1 to 4).
2. Look at the sheet and write `art-refs/_picks/<slug>.json`: `{ "1": { "pick": 2, "note": "why" }, … }` (`pick` 0 = none suitable).
3. `pnpm art:refs finalize <slug …|--all>` downloads the chosen photos as `art-refs/<slug>/scene-N.jpg` with `credits.json`.

**What makes a photo restylable:** the real sport is visible with people in a clear pose; the focal group is large and not cut off; hero scenes show 2 to 4 people, action scenes 1 or 2 large; the background is simple; landscape orientation close to 3:2; sharp and daylit. **Reject:** audience or officials only, maps, logos, posters, legs-only crops, tiny figures, heavy watermarks or sponsor text, collages, night shots. Equipment scenes need the object clearly visible.

During generation the scene's own photo is sent as the composition to keep (same poses, same number of people), and every person is redrawn as a cartoon cast character.

## Category accent colours

| Category                | Accent     | Hex       |
| ----------------------- | ---------- | --------- |
| ball-games              | teal       | `#1F8A84` |
| stick-and-ball          | green      | `#3E8E4D` |
| folk-football           | moss olive | `#8A8A2E` |
| combat-and-contact      | rust red   | `#B5432A` |
| water                   | blue       | `#2B6CB0` |
| wheels                  | indigo     | `#5B4FC4` |
| equestrian              | amber      | `#C98A1B` |
| animal-sports           | mustard    | `#B89A1E` |
| racing                  | cyan       | `#1B9AAA` |
| throwing                | plum       | `#8E3B8E` |
| strength-and-endurance  | brick      | `#A8452E` |
| extreme                 | scarlet    | `#C8321F` |
| contests-and-challenges | rose       | `#C74B7A` |
| festivals-and-games     | violet     | `#7A4FB5` |
| hybrid                  | fuchsia    | `#B23A8E` |

## The four shots per sport

| File            | Shot                   | What it shows                                                                                    |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| `<slug>.webp`   | **Hero** (required)    | Wide scene: the sport happening, 2–4 characters, the setting. Used in the page header and cards. |
| `<slug>-2.webp` | **Action**             | Tight, dynamic: the single key move or moment, 1–2 characters.                                   |
| `<slug>-3.webp` | **Detail**             | Still life of the equipment laid out neatly, no characters (hands only if needed).               |
| `<slug>-4.webp` | **Culture** (optional) | The crowd, the place, the tradition around the sport.                                            |

The page shows the hero in the header and cards, and every extra shot in a gallery section.

## Workflow (per sport)

1. **Check the scenes** in `art-scenes/<slug>.json` (edit if a scene is wrong), then **generate the prompts:** `pnpm art:prompts <slug>` writes `art-prompts/<slug>.md` with all shots, the negative prompt and the reference checklist. Edit the scene text if it misses something.
2. **Collect references:** `pnpm art:refs <slug> --yes` fetches free Commons photos into `art-refs/<slug>/`, or add your own 2–5 photos or video stills. They are content references only.
3. **Attach to your image tool:**
   - **Style anchors** (A): 1–2 already-approved Sport 404 illustrations. Attach these every single time. This is what keeps the look identical.
   - **Content references** (B): the sport's own photos from `art-refs/<slug>/`.
   - Paste the prompt from the file. The prompt already tells the tool to take the _look_ from A and only the _content_ from B.
4. **Pick the best output**, drop it into `art-inbox/` named `<slug>.png` (or `-2`, `-3`, `-4`). Any format and size works.
5. **Normalise:** `pnpm art:convert` crops each image to 3:2, resizes it to 1600×1067 and saves a WebP under 250 KB in `public/photos/`.
6. **Check** the page (`pnpm dev`), then run the QA checklist below.

### Making the first style anchors

Before any sport, make 3–4 anchor illustrations (for example sepak takraw, cheese rolling, underwater hockey, kabaddi). Iterate until you love them, then freeze them in `art-refs/_anchors/`. Every later image uses 1–2 of them as the style reference. If the look starts to drift after many sports, regenerate from the anchors, never from the latest output.

## QA checklist (reject and regenerate if any fails)

- [ ] Same line weight and charcoal outline as the anchors
- [ ] Only paper, charcoal, vermilion and one category accent
- [ ] No text, letters, logos or watermarks anywhere
- [ ] Equipment is shaped like the real thing (check against the reference photos)
- [ ] Characters are friendly and simplified (no realistic faces, no distorted hands)
- [ ] Subject sits inside the central 80%; nothing important at the edges
- [ ] Mature or animal pages: nothing explicit, no depiction of harm
- [ ] Looks like the same illustrator as every other page

## Sensitive pages

Pages with `mature: true` (nudity events, animal-welfare controversies, dwarf throwing) get **objects, places and crowds only**: an empty beach with a finish ribbon, a street with barriers, equipment on a table. No undressed figures, no harm to animals, no mockery of people. The generator adds this rule automatically.

## Generating through the API

`pnpm art:generate <slug> --shot=hero,action,detail,culture --n=2` (dry run) then add `--yes`. It needs `OPENROUTER_API_KEY` in `.env.local`, attaches the style anchors and the sport's references, and writes candidates to `art-candidates/<slug>/`. Pick winners with `pnpm art:pick <file>`, then `pnpm art:convert`.

## Tool notes

- **Reference-capable tools** (GPT Image, Midjourney `--sref` for style and image prompts for content, Higgsfield, Flux with IP-Adapter): attach style anchors first, content references second.
- **Tools without references:** paste the style block and the scene description only, and be stricter in QA.
- Keep the same model and version for the whole project; switching models is the fastest way to lose consistency.
