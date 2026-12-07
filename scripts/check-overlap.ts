// Measures how much of each page's wording matches the sources it cites.
// Usage: pnpm overlap:check [slug …] [--refetch]      (no slugs = every page; sources are cached in .cache/sources/)
// For every cited URL it downloads the page text, then counts how many of our 8-word sequences appear in any source
// and finds the longest copied run. Writes overlap-report.json. Fetching is serial and slow on purpose.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const dir = path.join(root, "content", "sports");
const cache = path.join(root, ".cache", "sources");
const args = process.argv.slice(2);
const refetch = args.includes("--refetch");
const only = args.filter((a) => !a.startsWith("--"));
const slugs = (
  only.length
    ? only
    : fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => f.replace(/\.mdx$/, ""))
).sort();
const UA = { "User-Agent": "static-site-overlap-check/1.0 (originality check)" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(cache, { recursive: true });

const NGRAM = 8;
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

function htmlToText(html: string) {
  return html
    .replace(/<(script|style|nav|footer|header|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&[a-z]+;|&#\d+;/g, " ")
    .replace(/\s+/g, " ");
}

async function sourceText(url: string): Promise<string | undefined> {
  const file = path.join(cache, crypto.createHash("sha1").update(url).digest("hex") + ".txt");
  if (!refetch && fs.existsSync(file)) return fs.readFileSync(file, "utf8") || undefined;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (res.status === 429 || res.status >= 500) {
        await sleep(3000 * attempt);
        continue;
      }
      if (!res.ok || !/html|text/.test(res.headers.get("content-type") ?? "")) {
        fs.writeFileSync(file, ""); // remember the failure so reruns are fast
        return undefined;
      }
      const text = htmlToText(await res.text());
      fs.writeFileSync(file, text);
      await sleep(700);
      return text;
    } catch {
      await sleep(2000 * attempt);
    }
  }
  return undefined;
}

function pageText(slug: string) {
  const raw = fs.readFileSync(path.join(dir, `${slug}.mdx`), "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)!;
  const fm = parseYaml(m[1] ?? "") as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const parts: string[] = [
    raw.slice(m[0].length).replace(/^#{1,6}\s+.*$/gm, " "),
    fm.summary ?? "",
    ...(fm.facts ?? []),
    ...(fm.quickGuide ?? []),
  ];
  for (const f of fm.faqs ?? []) parts.push(f.a);
  for (const e of fm.events ?? []) parts.push(e.note);
  for (const g of fm.glossary ?? []) parts.push(g.definition);
  for (const r of fm.records ?? []) parts.push(r.detail);
  return { text: parts.join("\n"), urls: (fm.sources ?? []).map((s: { url: string }) => s.url) as string[] };
}

type Row = {
  slug: string;
  words: number;
  sourcesOk: number;
  sourcesTotal: number;
  ratio8: number;
  longestRun: number;
  sample: string;
  flag: boolean;
};
const rows: Row[] = [];

for (const slug of slugs) {
  const { text, urls } = pageText(slug);
  const sourceGrams = new Set<string>();
  let ok = 0;
  for (const u of urls) {
    const t = await sourceText(u);
    if (!t) continue;
    ok++;
    const w = norm(t);
    for (let i = 0; i + NGRAM <= w.length; i++) sourceGrams.add(w.slice(i, i + NGRAM).join(" "));
  }
  const w = norm(text);
  const hit: boolean[] = [];
  for (let i = 0; i + NGRAM <= w.length; i++) hit.push(sourceGrams.has(w.slice(i, i + NGRAM).join(" ")));
  const matched = hit.filter(Boolean).length;
  let best = 0;
  let bestAt = 0;
  for (let i = 0, run = 0; i < hit.length; i++) {
    run = hit[i] ? run + 1 : 0;
    if (run > best) {
      best = run;
      bestAt = i - run + 1;
    }
  }
  const longestRun = best ? best + NGRAM - 1 : 0;
  const ratio8 = hit.length ? matched / hit.length : 0;
  const row: Row = {
    slug,
    words: w.length,
    sourcesOk: ok,
    sourcesTotal: urls.length,
    ratio8,
    longestRun,
    sample: best ? w.slice(bestAt, bestAt + Math.min(longestRun, 24)).join(" ") : "",
    flag: longestRun >= 12 || ratio8 >= 0.015,
  };
  rows.push(row);
  console.log(
    `${slug.padEnd(34)} sources ${ok}/${urls.length}  8-gram match ${(ratio8 * 100).toFixed(1)}%  longest run ${longestRun}${row.flag ? "  <- FLAG" : ""}`,
  );
}

rows.sort((a, b) => b.ratio8 - a.ratio8);
const checked = rows.filter((r) => r.sourcesOk > 0);
console.log(
  `\n${rows.length} page(s); ${checked.length} had at least one readable source; ${rows.filter((r) => r.flag).length} flagged.`,
);
console.log(
  "Highest overlap:",
  rows
    .slice(0, 8)
    .map((r) => `${r.slug} ${(r.ratio8 * 100).toFixed(1)}%`)
    .join(", "),
);
fs.writeFileSync(path.join(root, "overlap-report.json"), JSON.stringify(rows, null, 2));
