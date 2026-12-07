// Copies a chosen candidate into art-inbox/ under the name the converter expects.
// Usage: pnpm art:pick art-candidates/cheese-rolling/cheese-rolling-v2.png
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) {
  console.error("Usage: pnpm art:pick <path to a candidate in art-candidates/>");
  process.exit(1);
}
const ext = path.extname(src);
// "<slug>[-N]-<model tag>-vN" -> "<slug>[-N]"; the candidate's folder is the slug.
const slug = path.basename(path.dirname(src));
const name = path.basename(src, ext);
const base = name.match(new RegExp(`^${slug}(-[2-4])?(?=-)`))?.[0] ?? name.replace(/-v\d+$/, "");
fs.mkdirSync("art-inbox", { recursive: true });
fs.copyFileSync(src, path.join("art-inbox", `${base}${ext}`));
console.log(`✓ art-inbox/${base}${ext}  (now run: pnpm art:convert)`);
