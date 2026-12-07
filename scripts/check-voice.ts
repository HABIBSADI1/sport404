// Measures machine-writing patterns and cross-page repetition in sport pages.
// Usage: pnpm voice:check [slug …] [--strict]      (no slugs = every page)
// Rules come from the stop-slop guide: no filler phrases, no em dashes, no binary contrasts, few adverbs,
// varied sentence length, no sentences repeated across pages. Prints a ranked table and writes voice-report.json.
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const dir = path.join(root, "content", "sports");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const only = args.filter((a) => !a.startsWith("--"));
const slugs = (
  only.length
    ? only
    : fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => f.replace(/\.mdx$/, ""))
).sort();

const SLOP = [
  "here's the thing",
  "here's what",
  "here's why",
  "it turns out",
  "the truth is",
  "make no mistake",
  "let that sink in",
  "at its core",
  "in today's",
  "it's worth noting",
  "it is worth noting",
  "worth noting",
  "at the end of the day",
  "when it comes to",
  "in a world where",
  "the reality is",
  "deep dive",
  "game-changer",
  "game changer",
  "moving forward",
  "navigate",
  "landscape",
  "tapestry",
  "delve",
  "testament",
  "vibrant",
  "nestled",
  "bustling",
  "rich history",
  "rich heritage",
  "stands as",
  "serves as",
  "plays a crucial role",
  "plays a vital role",
  "in conclusion",
  "whether you're",
  "whether you are",
  "look no further",
  "embark",
  "unleash",
  "elevate",
  "seamless",
  "journey",
  "realm",
  "beacon",
  "myriad",
  "paramount",
  "pivotal",
  "ever-evolving",
  "ever-changing",
  "a must-see",
  "unique experience",
  "truly",
  "fascinating",
  "captivating",
  "unforgettable",
  "thrilling spectacle",
  "something for everyone",
  "the stakes are high",
  "the implications",
  "it's important to note",
  "it is important to note",
  "not only",
  "boasts",
  "iconic",
  "cornerstone",
  "hallmark",
  "underscores",
  "showcases",
  "showcase",
  "fostering",
  "foster",
  "intricate",
  "meticulous",
  "dive into",
];
const BINARY = [
  /\bnot (?:just|only|merely|simply) [^.!?]{0,70}\bbut\b/i,
  /\bnot because [^.!?]{0,80}[,.] (?:but )?because\b/i,
  /\b(?:isn't|is not|wasn't|was not|aren't) (?:just |only )?(?:a |an |the )?[^.!?]{0,50}[.,;] (?:it's|it is|it was|they're|they are)\b/i,
  /\bmore than (?:just )?(?:a|an) [^.!?]{0,40}\bit(?:'s| is)\b/i,
  /\bstops being\b|\bstarts being\b|\bbecomes? a (?:test|celebration|symbol|statement)\b/i,
];
const ADVERB_OK = new Set(
  "only family early daily italy july assembly supply reply apply belly jelly holy ugly lovely lonely friendly likely unlikely rally tally ally bully fly butterfly monopoly anomaly italy lily sibling".split(
    " ",
  ),
);

type Doc = { slug: string; text: string; body: string; headings: string[] };

function plain(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+.*$/gm, " ")
    .replace(/[*_`>]/g, "")
    .replace(/^\s*[-+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "");
}

function load(slug: string): Doc {
  const raw = fs.readFileSync(path.join(dir, `${slug}.mdx`), "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)!;
  const fm = parseYaml(m[1] ?? "") as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const body = raw.slice(m[0].length);
  const parts: string[] = [fm.summary ?? "", ...(fm.facts ?? []), ...(fm.quickGuide ?? [])];
  for (const f of fm.faqs ?? []) parts.push(f.a);
  for (const e of fm.events ?? []) parts.push(e.note);
  for (const e of fm.equipment ?? []) parts.push(e.note);
  for (const g of fm.glossary ?? []) parts.push(g.definition);
  for (const r of fm.records ?? []) parts.push(r.detail);
  const headings = [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((x) => (x[1] ?? "").trim());
  return { slug, text: [plain(body), ...parts].join("\n\n"), body: plain(body), headings };
}

const sentences = (t: string) =>
  t
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=["'(\[]?[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.split(" ").length >= 3);
const words = (t: string) => t.split(/\s+/).filter(Boolean);
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const docs = slugs.map(load);
const all =
  slugs.length === fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).length
    ? docs
    : fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => load(f.replace(/\.mdx$/, "")));

// Sentences (8+ words) that occur on more than one page.
const seen = new Map<string, Set<string>>();
for (const d of all)
  for (const s of sentences(d.text)) {
    if (words(s).length < 8) continue;
    const k = norm(s);
    (seen.get(k) ?? seen.set(k, new Set()).get(k)!).add(d.slug);
  }

type Row = {
  slug: string;
  words: number;
  slop: number;
  slopHits: string[];
  emDash: number;
  binary: number;
  adverbs: number;
  whStart: number;
  passive: number;
  burst: number;
  dupSentences: number;
  score: number;
  flags: string[];
};
const rows: Row[] = docs.map((d) => {
  const lower = d.text.toLowerCase();
  const w = words(d.text).length;
  const ss = sentences(d.text);
  const hits = SLOP.filter((p) =>
    new RegExp(`(^|[^a-z])${p.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}([^a-z]|$)`).test(lower),
  );
  const emDash = (d.text.match(/[—–]|--/g) ?? []).length;
  const binary = BINARY.reduce((n, re) => n + (d.text.match(new RegExp(re.source, re.flags + "g")) ?? []).length, 0);
  const adverbs = words(lower).filter(
    (x) => /^[a-z]{5,}ly[.,;:!?]?$/.test(x) && !ADVERB_OK.has(x.replace(/[.,;:!?]$/, "")),
  ).length;
  const wh = ss.filter((s) => /^(what|when|where|which|who|why|how)\b/i.test(s)).length;
  const passive = ss.filter(
    (s) =>
      /\b(is|are|was|were|been|being|be) (?:\w+ly )?\w+(?:ed|en)\b(?! (?:by|in) the (?:end|middle))/i.test(s) &&
      /\bby\b|\bwas\b|\bwere\b/i.test(s),
  ).length;
  const lens = ss.map((s) => words(s).length);
  const mean = lens.reduce((a, b) => a + b, 0) / Math.max(lens.length, 1);
  const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(lens.length, 1));
  const dup = ss.filter((s) => words(s).length >= 8 && (seen.get(norm(s))?.size ?? 0) > 1).length;
  const per1k = (n: number) => (n / Math.max(w, 1)) * 1000;
  const flags: string[] = [];
  if (hits.length >= 3) flags.push(`slop x${hits.length}`);
  if (emDash > 0) flags.push(`dashes x${emDash}`);
  if (binary > 0) flags.push(`contrast x${binary}`);
  if (per1k(adverbs) > 9) flags.push(`adverbs ${per1k(adverbs).toFixed(0)}/1k`);
  if ((wh / Math.max(ss.length, 1)) * 100 > 6) flags.push(`wh-starts ${((wh / ss.length) * 100).toFixed(0)}%`);
  if ((passive / Math.max(ss.length, 1)) * 100 > 14) flags.push(`passive ${((passive / ss.length) * 100).toFixed(0)}%`);
  if (mean > 0 && sd / mean < 0.5) flags.push(`flat rhythm ${(sd / mean).toFixed(2)}`);
  if (dup > 0) flags.push(`repeated sentences x${dup}`);
  const score =
    hits.length * 2 +
    emDash * 0.5 +
    binary * 3 +
    per1k(adverbs) / 3 +
    dup * 4 +
    (sd / mean < 0.5 ? 4 : 0) +
    (passive / Math.max(ss.length, 1)) * 20;
  return {
    slug: d.slug,
    words: w,
    slop: hits.length,
    slopHits: hits,
    emDash,
    binary,
    adverbs,
    whStart: wh,
    passive,
    burst: sd / mean,
    dupSentences: dup,
    score,
    flags,
  };
});

// Heading skeletons: pages with the identical H2 list look templated.
const skeleton = new Map<string, string[]>();
for (const d of docs) {
  const k = d.headings.filter((h) => !h.startsWith("#")).join("|");
  (skeleton.get(k) ?? skeleton.set(k, []).get(k)!).push(d.slug);
}

rows.sort((a, b) => b.score - a.score);
console.log("slug".padEnd(34), "words", "score", "flags");
for (const r of rows.slice(0, only.length ? rows.length : 25))
  console.log(r.slug.padEnd(34), String(r.words).padStart(5), r.score.toFixed(0).padStart(5), r.flags.join(" · "));

const flagged = rows.filter((r) => r.flags.length);
const tot = (k: keyof Row) => rows.reduce((n, r) => n + (r[k] as number), 0);
console.log(`\n${rows.length} page(s) checked, ${flagged.length} with at least one flag.`);
console.log(
  `Pages with filler phrases: ${rows.filter((r) => r.slop >= 3).length} · em/en dashes in ${rows.filter((r) => r.emDash).length} (total ${tot("emDash")}) · contrast patterns in ${rows.filter((r) => r.binary).length} · ` +
    `flat rhythm ${rows.filter((r) => r.burst < 0.5).length} · repeated sentences in ${rows.filter((r) => r.dupSentences).length}`,
);
const topSlop = new Map<string, number>();
for (const r of rows) for (const h of r.slopHits) topSlop.set(h, (topSlop.get(h) ?? 0) + 1);
console.log(
  "Most common filler words:",
  [...topSlop.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([k, v]) => `${k} (${v})`)
    .join(", "),
);
const same = [...skeleton.values()].filter((v) => v.length > 3).sort((a, b) => b.length - a.length)[0];
if (same)
  console.log(
    `Largest group of pages with an identical heading skeleton: ${same.length} (e.g. ${same.slice(0, 3).join(", ")})`,
  );
fs.writeFileSync(path.join(root, "voice-report.json"), JSON.stringify(rows, null, 2));
if (strict && flagged.length) process.exit(1);
