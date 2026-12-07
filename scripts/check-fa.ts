// Coverage of the dev-only Persian overlay: which fields of each review-fa file fall back to English.
// Usage: node --experimental-strip-types --no-warnings scripts/check-fa.ts
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { parseFa } from "../lib/fa-content.ts";
import type { SportMeta } from "../lib/schemas.ts";

const dir = path.join(process.cwd(), "content", "sports");
let full = 0;
const missing: string[] = [];
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
  const slug = file.replace(/\.mdx$/, "");
  const fa = path.join(process.cwd(), "review-fa", `${slug}.md`);
  if (!fs.existsSync(fa)) {
    missing.push(slug);
    continue;
  }
  const en = parse(fs.readFileSync(path.join(dir, file), "utf8").split(/^---\s*$/m)[1]!) as SportMeta;
  const { overlay, fallbacks } = parseFa(fs.readFileSync(fa, "utf8"), en);
  console.assert(!overlay.body || overlay.body.startsWith("## "), `${slug}: body must start at an H2`);
  if (fallbacks.length) console.log(`${slug}: English kept for ${fallbacks.join(", ")}`);
  else full++;
}
console.log(
  `\n${full} fully Persian, ${missing.length} without a reading copy${missing.length ? `: ${missing.join(" ")}` : ""}`,
);
