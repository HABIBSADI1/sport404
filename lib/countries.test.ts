import assert from "node:assert/strict";
import { countriesOf, countrySlug } from "./countries.ts";

const cases: [string, string[]][] = [
  ["USA (Texas)", ["United States"]],
  ["Wales, UK", ["Wales"]],
  ["Canada, UK, USA and the Netherlands", ["Canada", "United Kingdom", "United States", "Netherlands"]],
  ["Canada and the United States", ["Canada", "United States"]],
  ["United States (live races); disputed (rubber ducks)", ["United States"]],
  ["Basque Country (Spain and France)", ["Spain", "France"]],
  ["Malay Peninsula & Thailand", ["Malaysia", "Thailand"]],
  ["Spain (claimed), Low Countries", ["Spain"]],
  ["France / Germany (early 20th century)", ["France", "Germany"]],
  ["Unknown (ancient)", []],
  ["Alpine Europe (France, Italy, Switzerland)", []],
];
for (const [input, want] of cases) assert.deepEqual(countriesOf(input), want, input);
assert.equal(countrySlug("United States"), "united-states");
console.log(`countries: ${cases.length} cases ok`);
