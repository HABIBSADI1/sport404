// Normalises raw generated images for the site.
// Usage: pnpm art:convert        (reads art-inbox/, writes public/photos/, then moves originals to art-inbox/done/)
// Each file must be named after a slug: <slug>.png, <slug>-2.jpg, <slug>-3.webp, <slug>-4.png (any size or format).
// Output: centre-cropped to 3:2, 1600x1067, with the sport404.com mark bottom-right, WebP, quality lowered until it is under ~250 KB.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const inbox = path.join(root, "art-inbox");
const out = path.join(root, "public", "photos");
const done = path.join(inbox, "done");
const sportsDir = path.join(root, "content", "sports");

const W = 1600;
const H = 1067;
const MAX_BYTES = 250 * 1024;
// Brand mark in the bottom-right corner: small and semi-transparent so it never competes with the picture.
const WATERMARK = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="236" height="56">
  <rect width="236" height="56" rx="28" fill="#1F1C18" fill-opacity="0.55"/>
  <circle cx="28" cy="28" r="17" fill="#D9481C"/>
  <path d="M18.5 16.5c6.8 7.2 6.8 15.8 0 23M37.5 16.5c-6.8 7.2-6.8 15.8 0 23" fill="none" stroke="#1F1C18" stroke-width="2.6" stroke-linecap="round"/>
  <text x="56" y="37" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#FFFFFF" fill-opacity="0.92">sport404.com</text>
</svg>`);
const exts = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".tif", ".tiff"]);

const slugs = new Set(
  fs
    .readdirSync(sportsDir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, "")),
);

fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(done, { recursive: true });

const files = fs.readdirSync(inbox).filter((f) => exts.has(path.extname(f).toLowerCase()));
if (!files.length) {
  console.log("art-inbox/ is empty. Drop <slug>.png, <slug>-2.png … there first.");
  process.exit(0);
}

let ok = 0;
for (const file of files) {
  const base = path.basename(file, path.extname(file));
  const slug = base.replace(/-[234]$/, "");
  if (!slugs.has(slug)) {
    console.error(`✗ ${file}: "${slug}" is not a sport slug (check the file name)`);
    continue;
  }
  const src = path.join(inbox, file);
  const meta = await sharp(src).metadata();
  const ratio = (meta.width ?? 1) / (meta.height ?? 1);
  const warn: string[] = [];
  if ((meta.width ?? 0) < 1200) warn.push(`small source (${meta.width}px wide, 1600+ recommended)`);
  if (Math.abs(ratio - 1.5) > 0.2) warn.push(`ratio ${ratio.toFixed(2)} is far from 3:2, edges will be cropped`);

  // Re-encode at falling quality until the file is light enough.
  let buf: Buffer = Buffer.alloc(0);
  let q = 84;
  for (; q >= 56; q -= 6) {
    buf = await sharp(src)
      .resize(W, H, { fit: "cover", position: "centre" })
      .composite([{ input: WATERMARK, top: H - 56 - 24, left: W - 236 - 24 }])
      .webp({ quality: q, effort: 5 })
      .toBuffer();
    if (buf.length <= MAX_BYTES) break;
  }
  fs.writeFileSync(path.join(out, `${base}.webp`), buf);
  fs.renameSync(src, path.join(done, file));
  ok++;
  console.log(
    `✓ ${base}.webp  ${Math.round(buf.length / 1024)} KB (q${q})${warn.length ? "  ⚠ " + warn.join("; ") : ""}`,
  );
}
console.log(`\n${ok}/${files.length} converted. Originals moved to art-inbox/done/.`);
