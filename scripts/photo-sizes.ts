// Writes smaller copies of public/photos/*.webp into public/photos/w640/ and w1080/ for phones and cards.
// Runs before every build; skips copies that are already newer than their source.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public", "photos");
let made = 0;
for (const w of [640, 1080]) {
  const outDir = path.join(dir, `w${w}`);
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".webp"))) {
    const src = path.join(dir, f);
    const out = path.join(outDir, f);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
    await sharp(src).resize(w).webp({ quality: 78 }).toFile(out);
    made++;
  }
}
console.log(`photo-sizes: ${made} copies written`);
