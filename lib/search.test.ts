// Run with: node --experimental-strip-types lib/search.test.ts
import assert from "node:assert/strict";
import { search, scoreDoc, type SearchDoc } from "./search.ts";

const doc = (title: string, extra: Partial<SearchDoc> = {}): SearchDoc => ({
  type: "sport",
  slug: title.toLowerCase(),
  href: `/sports/${title.toLowerCase()}`,
  title,
  summary: "",
  aliases: [],
  tags: [],
  ...extra,
});

const docs = [
  doc("Hurling", { summary: "Irish stick game with a ball" }),
  doc("Underwater Hockey", { aliases: ["octopush"] }),
  doc("Kin-Ball", { summary: "giant ball game", tags: ["Canada"] }),
];

assert.equal(scoreDoc(docs[0]!, ""), 0, "empty query matches nothing");
assert.deepEqual(
  search(docs, "octopush").map((d) => d.title),
  ["Underwater Hockey"],
  "alias match",
);
assert.equal(search(docs, "ball")[0]?.title, "Kin-Ball", "title hit outranks summary hit");
assert.deepEqual(
  search(docs, "ball canada").map((d) => d.title),
  ["Kin-Ball"],
  "all terms must match",
);
assert.equal(search(docs, "HURLÍNG").length, 1, "case and accent insensitive");
console.log("search.test.ts: all assertions passed");
