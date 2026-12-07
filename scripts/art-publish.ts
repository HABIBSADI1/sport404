// Publishes approved reference photos to the site.
// For every sport with art-refs/<slug>/scene-N.jpg (from finalize), writes:
//   public/photos/<slug>.webp      scene 1 (hero, 1600x1067)
//   public/photos/<slug>-2.webp … -4.webp   scenes 2 to 4 (gallery)
//   public/photos/credits.json     author, licence and source page for every published photo
// Usage: pnpm art:publish [slug …]   (no slugs = every sport that has finalized photos)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const refs = path.join(root, "art-refs");
const out = path.join(root, "public", "photos");
const args = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const slugs = args.length
  ? args
  : fs.readdirSync(refs).filter((d) => !d.startsWith("_") && fs.existsSync(path.join(refs, d, "credits.json")));

const credits: Record<string, unknown[]> = fs.existsSync(path.join(out, "credits.json"))
  ? JSON.parse(fs.readFileSync(path.join(out, "credits.json"), "utf8"))
  : {};

let n = 0;
for (const slug of slugs) {
  const dir = path.join(refs, slug);
  const cfile = path.join(dir, "credits.json");
  if (!fs.existsSync(cfile)) {
    console.log(`– ${slug}: no finalized photos`);
    continue;
  }
  const list = JSON.parse(fs.readFileSync(cfile, "utf8")) as {
    scene: number;
    title?: string;
    author?: string;
    license?: string;
    page?: string;
    sceneTitle?: string;
  }[];
  const published: unknown[] = [];
  for (const c of list) {
    const src = path.join(dir, `scene-${c.scene}.jpg`);
    if (!fs.existsSync(src) || c.scene < 1 || c.scene > 4) continue;
    const name = c.scene === 1 ? slug : `${slug}-${c.scene}`;
    await sharp(src)
      .resize(1600, 1067, { fit: "cover", position: "centre" })
      .webp({ quality: 80, effort: 5 })
      .toFile(path.join(out, `${name}.webp`));
    published.push({
      file: `${name}.webp`,
      scene: c.scene,
      title: c.title,
      author: c.author,
      license: c.license,
      page: c.page,
    });
    n++;
  }
  if (published.length) credits[slug] = published;
  console.log(`✓ ${slug}: ${published.length} photo(s)`);
}
fs.writeFileSync(path.join(out, "credits.json"), JSON.stringify(credits, null, 2));
console.log(`\n${n} photo(s) published. Credits in public/photos/credits.json`);
