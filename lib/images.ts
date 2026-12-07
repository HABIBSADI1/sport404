import fs from "node:fs";
import path from "node:path";

/**
 * Own photos live in public/photos/<slug>.<ext>. A sport without a photo falls back to its generated poster.
 * Recommended: 1600x1067 (3:2) WebP, subject centred with ~10% margin (cards and hero crop the edges).
 */
const EXT = ["avif", "webp", "jpg", "jpeg", "png"] as const;
const dir = path.join(process.cwd(), "public", "photos");

let cache: Map<string, string> | undefined;
function load() {
  // Cached for builds; re-read in dev so newly added photos show up without a restart.
  if (cache && process.env.NODE_ENV === "production") return cache;
  const found = new Map<string, string>();
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir)) {
      const ext = path.extname(file).slice(1).toLowerCase();
      if ((EXT as readonly string[]).includes(ext))
      {
        // ?v= changes whenever the file does, so a replaced photo never shows a stale cached copy.
        const v = Math.round(fs.statSync(path.join(dir, file)).mtimeMs).toString(36);
        found.set(path.basename(file, path.extname(file)), `/photos/${file}?v=${v}`);
      }
    }
  }
  cache = found;
  return found;
}

/** Public URL of the sport's own photo, or undefined when none has been added yet. */
export const photoFor = (slug: string) => load().get(slug);

/** Extra shots <slug>-2 … <slug>-4 (action, detail, culture), in order. Missing ones are skipped. */
export const galleryFor = (slug: string) =>
  [2, 3, 4]
    .map((n) => ({ n, src: load().get(`${slug}-${n}`) }))
    .filter((x): x is { n: number; src: string } => !!x.src);

/** Alt text written for each scene in art-scenes/<slug>.json (index 1 = hero, 2–4 = gallery). */
export function sceneAlt(slug: string, n: number): string | undefined {
  const file = path.join(process.cwd(), "art-scenes", `${slug}.json`);
  if (!fs.existsSync(file)) return undefined;
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as { scenes?: { alt?: string }[] };
    return data.scenes?.[n - 1]?.alt;
  } catch {
    return undefined;
  }
}

type Credit = { file: string; scene: number; title?: string; author?: string; license?: string; page?: string };

/** Photo credits written by scripts/art-publish.ts (public/photos/credits.json). */
export function creditsFor(slug: string): Credit[] {
  const file = path.join(process.cwd(), "public", "photos", "credits.json");
  if (!fs.existsSync(file)) return [];
  try {
    return (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, Credit[]>)[slug] ?? [];
  } catch {
    return [];
  }
}
