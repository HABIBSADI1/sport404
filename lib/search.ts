/** Lightweight client-side search. The site is small enough that no index library is needed. */
export type SearchDoc = {
  type: "sport" | "guide";
  slug: string;
  href: string;
  title: string;
  summary: string;
  aliases: string[];
  tags: string[];
};

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** Scores a doc against every query term. All terms must match somewhere; title hits rank highest. */
export function scoreDoc(doc: SearchDoc, query: string): number {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 0;
  const title = normalize(doc.title);
  const aliases = normalize(doc.aliases.join(" "));
  const tags = normalize(doc.tags.join(" "));
  const summary = normalize(doc.summary);
  let total = 0;
  for (const t of terms) {
    const s =
      (title.startsWith(t) ? 12 : 0) +
      (title.includes(t) ? 8 : 0) +
      (aliases.includes(t) ? 6 : 0) +
      (tags.includes(t) ? 3 : 0) +
      (summary.includes(t) ? 1 : 0);
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

export function search(docs: SearchDoc[], query: string): SearchDoc[] {
  return docs
    .map((d) => ({ d, s: scoreDoc(d, query) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.d);
}
