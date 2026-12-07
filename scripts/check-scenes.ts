// Validates art-scenes/<slug>.json. Usage: pnpm scenes:check [slug …]   (no slugs = every sport)
import fs from "node:fs";
import path from "node:path";
import { scenesFileSchema } from "../lib/scenes.ts";

const root = process.cwd();
const sports = fs
  .readdirSync(path.join(root, "content", "sports"))
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => f.replace(/\.mdx$/, ""));
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : sports;

// Words that would push an image generator towards trademarks or real people's likenesses.
const risky = /\b(harry potter|hogwarts|red bull|coca-cola|nike|adidas|guinness|nathan'?s|olympic rings|disney)\b/i;

let bad = 0;
let missing = 0;
for (const slug of slugs) {
  const file = path.join(root, "art-scenes", `${slug}.json`);
  if (!fs.existsSync(file)) {
    missing++;
    if (process.argv.slice(2).length) console.error(`✗ ${slug}: art-scenes/${slug}.json missing`);
    continue;
  }
  const problems: string[] = [];
  try {
    const parsed = scenesFileSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
    if (!parsed.success) problems.push(parsed.error.message);
    else {
      if (parsed.data.slug !== slug) problems.push(`slug "${parsed.data.slug}" must equal the file name`);
      if (parsed.data.scenes[0]?.kind !== "hero") problems.push("scene 1 must have kind hero");
      for (const s of parsed.data.scenes)
        if (risky.test(`${s.title} ${s.description}`))
          problems.push(`"${s.title}" mentions a brand or trademark: describe it generically`);
    }
  } catch (e) {
    problems.push(`invalid JSON: ${(e as Error).message}`);
  }
  if (problems.length) {
    bad++;
    console.error(`✗ ${slug}\n  - ${problems.join("\n  - ")}`);
  } else if (process.argv.slice(2).length) console.log(`✓ ${slug}`);
}
console.log(`scenes: ${slugs.length - missing - bad} valid, ${bad} invalid, ${missing} not written yet`);
process.exit(bad ? 1 : 0);
