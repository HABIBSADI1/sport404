// Recovers author, licence and source page for photos downloaded without them (wiki_* files),
// by looking each file up on Wikimedia Commons by its SHA-1. Copies nothing into the site.
// Writes art-refs/_recovered/<slug>.json: every file with its Commons page, licence, author and an ok flag.
// Files that are not on Commons (e.g. Bing downloads) are listed as unusable.
// Usage: pnpm photos:recover <folder with one subfolder per sport> [slug …]   (resumes: done slugs are skipped)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { FREE, JUNK, WATERMARK_SOURCE } from "./photo-rules.ts";

const [src, ...only] = process.argv.slice(2);
if (!src || !fs.existsSync(src)) throw new Error("Usage: pnpm photos:recover <downloads folder> [slug …]");
const out = path.join(process.cwd(), "art-refs", "_recovered");
fs.mkdirSync(out, { recursive: true });

const API = "https://commons.wikimedia.org/w/api.php";
const UA = { "User-Agent": "SportsAtlasPhotoAudit/1.0" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const strip = (h = "") =>
  h
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

async function api(params: Record<string, string>) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch(`${API}?${new URLSearchParams({ ...params, format: "json" })}`, { headers: UA }).catch(
      () => undefined,
    );
    if (res?.ok) return res.json();
    // Commons rate limit: honour Retry-After, otherwise back off 30 s, 60 s, …
    const wait = Number(res?.headers.get("retry-after")) * 1000 || 30_000 * (attempt + 1);
    console.log(`  Commons said ${res?.status ?? "network error"}; waiting ${Math.round(wait / 1000)} s`);
    await sleep(wait);
  }
  throw new Error("Commons API kept failing");
}

type Row = {
  file: string;
  title?: string;
  page?: string;
  author?: string;
  license?: string;
  ok: boolean;
  why?: string;
};

const slugs = (only.length ? only : fs.readdirSync(src)).filter((d) => fs.statSync(path.join(src, d)).isDirectory());
for (const slug of slugs) {
  const dest = path.join(out, `${slug}.json`);
  if (fs.existsSync(dest)) continue;
  const files = fs.readdirSync(path.join(src, slug)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const rows: Row[] = [];
  for (const file of files) {
    if (!file.startsWith("wiki_")) {
      rows.push({ file, ok: false, why: "not from Commons (source and licence unknown)" });
      continue;
    }
    const sha1 = crypto
      .createHash("sha1")
      .update(fs.readFileSync(path.join(src, slug, file)))
      .digest("hex");
    const hit = (await api({ action: "query", list: "allimages", aisha1: sha1 })).query?.allimages?.[0];
    rows.push(hit ? { file, title: hit.title, ok: false } : { file, ok: false, why: "not found on Commons" });
    await sleep(1200);
  }
  // Licence and author, 50 titles per request.
  const found = rows.filter((r) => r.title);
  for (let i = 0; i < found.length; i += 50) {
    const batch = found.slice(i, i + 50);
    const pages =
      (
        await api({
          action: "query",
          prop: "imageinfo",
          iiprop: "extmetadata|url",
          titles: batch.map((r) => r.title!).join("|"),
        })
      ).query?.pages ?? {};
    for (const p of Object.values(pages) as {
      title: string;
      imageinfo?: { descriptionurl?: string; extmetadata?: Record<string, { value?: string }> }[];
    }[]) {
      const r = batch.find((b) => b.title === p.title);
      const info = p.imageinfo?.[0];
      if (!r || !info) continue;
      const m = info.extmetadata ?? {};
      r.page = info.descriptionurl;
      r.license = strip(m.LicenseShortName?.value) || "unknown";
      r.author = strip(m.Artist?.value).slice(0, 120);
      r.why = !FREE.test(r.license)
        ? `licence not free: ${r.license}`
        : !r.author
          ? "no author to credit"
          : JUNK.test(r.title!)
            ? "title looks like a logo, map, sign or similar"
            : WATERMARK_SOURCE.test(r.author) || WATERMARK_SOURCE.test(r.title!)
              ? "agency source, likely watermarked"
              : undefined;
      r.ok = !r.why;
    }
    await sleep(1000);
  }
  fs.writeFileSync(dest, JSON.stringify(rows, null, 2));
  console.log(
    `${slug}: ${rows.filter((r) => r.ok).length}/${rows.length} usable (licence-wise; still needs a visual check)`,
  );
}
