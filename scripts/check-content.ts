// Validates sport MDX files without a full Next build, so writers can check their own batch.
// Usage: pnpm content:check [slug ...]   (no slugs = every file in content/sports)
// `related` is checked against content/roster.json, so pages can reference sports not written yet.
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { sportSchema } from "../lib/schemas.ts";

const dir = path.join(process.cwd(), "content", "sports");
const roster = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "roster.json"), "utf8")) as {
  batches: Record<string, string[]>;
};
const known = new Set(Object.values(roster.batches).flat());

// --v2: the upgraded page standard (docs/CONTENT_GUIDE.md, "Version 2").
const v2 = process.argv.includes("--v2");
const args = process.argv.slice(2).filter((a) => a !== "--v2");
const slugs = args.length
  ? args
  : fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => f.replace(/\.mdx$/, ""));

let failed = 0;
for (const slug of slugs) {
  const file = path.join(dir, `${slug}.mdx`);
  const problems: string[] = [];
  if (!fs.existsSync(file)) problems.push("file missing");
  else {
    const raw = fs.readFileSync(file, "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) problems.push("missing frontmatter");
    else {
      const parsed = sportSchema.safeParse(parseYaml(match[1] ?? ""));
      if (!parsed.success) problems.push(parsed.error.message);
      else {
        const d = parsed.data;
        if (d.slug !== slug) problems.push(`slug "${d.slug}" must equal filename`);
        if (d.updated < d.published) problems.push(`updated ${d.updated} is before published ${d.published}`);
        if (!known.has(slug)) problems.push("slug is not in content/roster.json");
        const bad = d.related.filter((r) => !known.has(r) || r === slug);
        if (bad.length) problems.push(`related not in roster: ${bad.join(", ")}`);
        const body = raw.slice(match[0].length);
        for (const h of ["## History & Origin", "## Rules & How to Play"])
          if (!body.includes(h)) problems.push(`body missing "${h}"`);
        const words = body.split(/\s+/).filter(Boolean).length;
        if (words < 450) problems.push(`body too short (${words} words, need 450+)`);
        if (v2) {
          if (words < 900 || words > 1600) problems.push(`v2: body is ${words} words, need 900–1600`);
          const h2 = (body.match(/^## .+$/gm) ?? []).length;
          if (h2 < 4) problems.push(`v2: body has ${h2} H2 sections, need 4+`);
          if (!/^## How to Try It/m.test(body)) problems.push('v2: body missing "## How to Try It"');
          if (!d.quickGuide) problems.push("v2: quickGuide missing");
          if (!d.glossary || d.glossary.length < 4) problems.push("v2: glossary needs 4+ terms");
          if (d.facts.length < 5) problems.push("v2: facts need 5+");
          if (d.faqs.length < 5) problems.push("v2: faqs need 5+");
          if (d.sources.length < 2) problems.push("v2: sources need 2+");
        }
        // Plain HTML table tags are allowed (MDX here has no GFM tables); any other < or { is not.
        const tableTags = /<\/?(?:table|thead|tbody|tr|th|td)>/g;
        if (/[<{]/.test(body.replace(/`[^`]*`/g, "").replace(tableTags, "")))
          problems.push("body contains < or { (MDX would parse them as JSX)");
      }
    }
  }
  if (problems.length) {
    failed++;
    console.error(`✗ ${slug}\n  - ${problems.join("\n  - ")}`);
  } else console.log(`✓ ${slug}`);
}
console.log(`\n${slugs.length - failed}/${slugs.length} valid`);
process.exit(failed ? 1 : 0);
