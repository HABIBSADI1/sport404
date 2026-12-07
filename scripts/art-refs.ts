// Reference photos from Wikimedia Commons (free licences only), chosen by LOOKING at them.
//
//   Step 1  pnpm art:refs candidates <slug …|--all>   collects 4 candidate photos per scene and builds a numbered
//                                                      contact sheet: art-refs/_cand/<slug>/sheet.jpg (+ meta.json)
//   Step 2  (look at the sheet and write art-refs/_picks/<slug>.json, see docs/IMAGE_STYLE.md)
//   Step 3  pnpm art:refs finalize <slug …|--all>     downloads the chosen photos at 1280px to
//                                                      art-refs/<slug>/scene-N.jpg with credits.json
//   Extra   pnpm art:refs search "query"              lists free photos for a query (nothing is saved)
//
// Photos are references for composition, poses and equipment. Each file is verified and re-encoded by sharp.
// Mature pages are skipped (their scenes show objects and places only).
import fs from "node:fs";
import path from "node:path";
import { FREE, JUNK, WATERMARK_SOURCE } from "./photo-rules.ts";
import sharp, { type OverlayOptions } from "sharp";

const root = process.cwd();
const [mode, ...rest] = process.argv.slice(2);
const all = rest.includes("--all");
const force = rest.includes("--force");
const sportsDir = path.join(root, "content", "sports");
const refsDir = path.join(root, "art-refs");
const picksDir = path.join(refsDir, "_picks");
const UA = { "User-Agent": "static-site-art-refs/1.0 (reference lookup)" };
const PER_SCENE = 4;

const everySlug = fs
  .readdirSync(sportsDir)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => f.replace(/\.mdx$/, ""));
const slugsArg = all ? everySlug : rest.filter((a) => !a.startsWith("--"));

// Whole-string match, so "CC BY-NC" and "CC BY-ND" are rejected.
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Info = {
  url?: string;
  thumburl?: string;
  descriptionurl?: string;
  width?: number;
  height?: number;
  mime?: string;
  extmetadata?: Record<string, { value?: string }>;
};
type Page = { title: string; imageinfo?: Info[] };
type Cand = { title: string; thumb: string; license: string; author: string; page: string; w: number; h: number };

async function getJson<T>(url: string): Promise<T | undefined> {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (res.status === 429 || res.status >= 500) {
        await sleep(2000 * attempt);
        continue;
      }
      if (!res.ok) return undefined;
      return (await res.json()) as T;
    } catch {
      await sleep(3000 * attempt); // timeouts and dropped connections: wait, then retry
    }
  }
  return undefined;
}

async function getBuffer(url: string): Promise<Buffer | undefined> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (res.status === 429 || res.status >= 500) {
        await sleep(2000 * attempt);
        continue;
      }
      if (!res.ok) return undefined;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      await sleep(3000 * attempt);
    }
  }
  return undefined;
}

const toCand = (p: Page): Cand | undefined => {
  const i = p.imageinfo?.[0];
  const m = i?.extmetadata ?? {};
  if (!i?.thumburl || !/^image\/(jpeg|png|webp)$/.test(i.mime ?? "")) return undefined;
  const license = (m.LicenseShortName?.value ?? "unknown").trim();
  const author = String(m.Artist?.value ?? "").replace(/<[^>]*>/g, "");
  if (!FREE.test(license) || JUNK.test(p.title) || WATERMARK_SOURCE.test(author) || WATERMARK_SOURCE.test(p.title))
    return undefined;
  return {
    title: p.title,
    thumb: i.thumburl,
    license,
    author: String(m.Artist?.value ?? "unknown")
      .replace(/<[^>]*>/g, "")
      .trim()
      .slice(0, 80),
    page: i.descriptionurl ?? "",
    w: i.width ?? 0,
    h: i.height ?? 0,
  };
};

async function search(q: string, thumbWidth: number): Promise<Cand[]> {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      format: "json",
      generator: "search",
      gsrnamespace: "6",
      gsrlimit: "15",
      gsrsearch: `${q} filetype:bitmap`,
      prop: "imageinfo",
      iiprop: "url|extmetadata|size|mime",
      iiurlwidth: String(thumbWidth),
    });
  const json = await getJson<{ query?: { pages?: Record<string, Page> } }>(url);
  await sleep(600);
  return Object.values(json?.query?.pages ?? {})
    .map(toCand)
    .filter((c): c is Cand => !!c && c.w >= 1000 && c.w / Math.max(c.h, 1) >= 1.15 && c.w / Math.max(c.h, 1) <= 2)
    .sort((a, b) => Math.abs(a.w / a.h - 1.5) - Math.abs(b.w / b.h - 1.5)); // closest to our 3:2 frame first
}

const isMature = (slug: string) =>
  /^mature:\s*true/m.test(fs.readFileSync(path.join(sportsDir, `${slug}.mdx`), "utf8"));
type SceneFile = { scenes: { title: string; kind: string; referenceSearch: string[] }[] };
const scenesOf = (slug: string) =>
  (JSON.parse(fs.readFileSync(path.join(root, "art-scenes", `${slug}.json`), "utf8")) as SceneFile).scenes;

/** Runs `fn` over items with a small worker pool (kind to the Commons servers). */
async function pool<T>(items: T[], size: number, fn: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) await fn(items[i++] as T);
    }),
  );
}

// ---------- Step 1: candidates + contact sheet ----------
const CELL_W = 400;
const CELL_H = 267;
const GUTTER = 64;

async function candidates(slug: string) {
  const dir = path.join(refsDir, "_cand", slug);
  if (!force && fs.existsSync(path.join(dir, "sheet.jpg"))) return console.log(`= ${slug}: sheet exists`);
  const scenes = scenesOf(slug);
  const used = new Set<string>();
  const rows: Cand[][] = [];
  for (const sc of scenes) {
    const found: Cand[] = [];
    for (const q of sc.referenceSearch) {
      for (const c of await search(q, 480)) {
        if (found.length < PER_SCENE && !used.has(c.title)) {
          found.push(c);
          used.add(c.title);
        }
      }
      if (found.length >= PER_SCENE) break;
    }
    rows.push(found);
  }
  fs.mkdirSync(dir, { recursive: true });

  const composites: OverlayOptions[] = [];
  for (const [r, cands] of rows.entries()) {
    composites.push({
      input: Buffer.from(
        `<svg width="${GUTTER}" height="${CELL_H}" xmlns="http://www.w3.org/2000/svg"><text x="32" y="${CELL_H / 2 + 8}" font-size="26" font-family="Arial, sans-serif" font-weight="bold" fill="#fff" text-anchor="middle">S${r + 1}</text></svg>`,
      ),
      left: 0,
      top: r * (CELL_H + 4),
    });
    for (const [c, cand] of cands.entries()) {
      const buf = await getBuffer(cand.thumb);
      await sleep(300);
      if (!buf) continue;
      try {
        const img = await sharp(buf)
          .resize(CELL_W, CELL_H, { fit: "contain", background: "#333" })
          .jpeg({ quality: 80 })
          .toBuffer();
        const left = GUTTER + c * (CELL_W + 4);
        const top = r * (CELL_H + 4);
        composites.push({ input: img, left, top });
        composites.push({
          input: Buffer.from(
            `<svg width="46" height="46" xmlns="http://www.w3.org/2000/svg"><circle cx="23" cy="23" r="21" fill="#1F1C18" stroke="#fff" stroke-width="2"/><text x="23" y="32" font-size="26" font-family="Arial, sans-serif" font-weight="bold" fill="#fff" text-anchor="middle">${c + 1}</text></svg>`,
          ),
          left: left + 6,
          top: top + 6,
        });
      } catch {
        /* unreadable thumbnail: leave the cell empty */
      }
    }
  }
  const width = GUTTER + PER_SCENE * (CELL_W + 4);
  const height = scenes.length * (CELL_H + 4);
  await sharp({ create: { width, height, channels: 3, background: "#222" } })
    .composite(composites)
    .jpeg({ quality: 82 })
    .toFile(path.join(dir, "sheet.jpg"));
  fs.writeFileSync(
    path.join(dir, "meta.json"),
    JSON.stringify(
      rows.map((cands, r) => ({ scene: r + 1, title: scenes[r]?.title, kind: scenes[r]?.kind, candidates: cands })),
      null,
      2,
    ),
  );
  console.log(`✓ ${slug}: ${rows.map((r) => r.length).join("/")} candidates -> art-refs/_cand/${slug}/sheet.jpg`);
}

// ---------- Step 3: download the chosen photos ----------
type Pick = { pick: number; note?: string };
async function finalize(slug: string) {
  const pf = path.join(picksDir, `${slug}.json`);
  const mf = path.join(refsDir, "_cand", slug, "meta.json");
  if (!fs.existsSync(pf) || !fs.existsSync(mf)) return console.log(`– ${slug}: no picks yet`);
  const picks = JSON.parse(fs.readFileSync(pf, "utf8")) as Record<string, Pick>;
  const meta = JSON.parse(fs.readFileSync(mf, "utf8")) as { scene: number; title: string; candidates: Cand[] }[];
  const dir = path.join(refsDir, slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (/^scene-\d\.jpg$/.test(f)) fs.rmSync(path.join(dir, f));
  const credits: unknown[] = [];
  const line: string[] = [];
  for (const m of meta) {
    const p = picks[String(m.scene)];
    const cand = p && p.pick > 0 ? m.candidates[p.pick - 1] : undefined;
    if (!cand) {
      line.push(`S${m.scene}: none`);
      continue;
    }
    const json = await getJson<{ query?: { pages?: Record<string, Page> } }>(
      "https://commons.wikimedia.org/w/api.php?" +
        new URLSearchParams({
          action: "query",
          format: "json",
          titles: cand.title,
          prop: "imageinfo",
          iiprop: "url|size",
          iiurlwidth: "1280",
        }),
    );
    const info = Object.values(json?.query?.pages ?? {})[0]?.imageinfo?.[0];
    const buf = info?.thumburl ? await getBuffer(info.thumburl) : undefined;
    if (!buf) {
      line.push(`S${m.scene}: download failed`);
      continue;
    }
    try {
      await sharp(buf)
        .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toFile(path.join(dir, `scene-${m.scene}.jpg`));
      credits.push({ scene: m.scene, sceneTitle: m.title, ...cand, note: p?.note });
      line.push(`S${m.scene}: saved`);
    } catch {
      line.push(`S${m.scene}: unreadable`);
    }
    await sleep(600);
  }
  fs.writeFileSync(path.join(dir, "credits.json"), JSON.stringify(credits, null, 2));
  console.log(`${slug}: ${line.join(" | ")}`);
}

// ---------- Simple mode: download several photos per scene for manual curation ----------
// Files: art-refs/<slug>/s<scene>-<n>.jpg (1280px) + credits.json. Delete the ones you do not want, add your own.
const PER_SCENE_COLLECT = Number(process.env.REFS_PER_SCENE ?? 3);
async function collect(slug: string) {
  const dir = path.join(refsDir, slug);
  const mark = path.join(dir, ".collected");
  if (!force && fs.existsSync(mark)) return console.log(`= ${slug}: already collected`);
  const scenes = scenesOf(slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (/^(scene-\d|s\d-\d+)\.jpg$/.test(f)) fs.rmSync(path.join(dir, f)); // my own earlier files only
  const used = new Set<string>();
  const credits: unknown[] = [];
  const line: string[] = [];
  for (const [i, sc] of scenes.entries()) {
    const found: Cand[] = [];
    for (const q of sc.referenceSearch) {
      for (const c of await search(q, 1280)) {
        if (found.length < PER_SCENE_COLLECT && !used.has(c.title)) {
          found.push(c);
          used.add(c.title);
        }
      }
      if (found.length >= PER_SCENE_COLLECT) break;
    }
    let n = 0;
    for (const c of found) {
      const buf = await getBuffer(c.thumb);
      await sleep(400);
      if (!buf) continue;
      try {
        n++;
        await sharp(buf)
          .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
          .jpeg({ quality: 82 })
          .toFile(path.join(dir, `s${i + 1}-${n}.jpg`));
        credits.push({ file: `s${i + 1}-${n}.jpg`, scene: i + 1, sceneTitle: sc.title, ...c });
      } catch {
        n--;
      }
    }
    line.push(`S${i + 1}: ${n}`);
  }
  fs.writeFileSync(path.join(dir, "credits.json"), JSON.stringify(credits, null, 2));
  fs.writeFileSync(mark, new Date().toISOString());
  console.log(`✓ ${slug}: ${line.join(" | ")}`);
}

// ---------- main ----------
if (mode === "collect") {
  // Disabled: it saved search results without anyone looking at them. Use candidates, look at the sheet, then finalize.
  console.error(
    "collect is disabled. Use: pnpm art:refs candidates <slug …|--all>, review the sheet, write art-refs/_picks/<slug>.json, then pnpm art:refs finalize <slug>.",
  );
  process.exit(1);
}
if (false) {
  const todo = slugsArg.filter((s) => everySlug.includes(s) && !isMature(s));
  if (!todo.length) {
    console.error("Usage: pnpm art:refs collect <slug …|--all>   (set REFS_PER_SCENE=3 to change how many per scene)");
    process.exit(1);
  }
  await pool(todo, 1, collect);
  console.log(`\ncollect done for ${todo.length} sport(s).`);
} else if (mode === "search") {
  const q = rest.filter((a) => !a.startsWith("--")).join(" ");
  for (const c of (await search(q, 480)).slice(0, 12))
    console.log(`${c.title}  [${c.license}]  ${c.w}x${c.h}  ${c.page}`);
} else if (mode === "candidates" || mode === "finalize") {
  const todo = slugsArg.filter((s) => everySlug.includes(s) && (mode === "finalize" || !isMature(s)));
  if (!todo.length) {
    console.error(`Nothing to do. Usage: pnpm art:refs ${mode} <slug …> | --all`);
    process.exit(1);
  }
  await pool(todo, 1, mode === "candidates" ? candidates : finalize);
  console.log(`\n${mode} done for ${todo.length} sport(s).`);
} else {
  console.error('Usage: pnpm art:refs candidates <slug …|--all> | finalize <slug …|--all> | search "query"');
  process.exit(1);
}
