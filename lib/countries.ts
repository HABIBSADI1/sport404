/** Turns a free-text `origin.country` ("USA (Texas)", "Wales, UK", "Canada and the United States") into country names. */
const alias: Record<string, string[]> = {
  USA: ["United States"],
  UK: ["United Kingdom"],
  "West Germany": ["Germany"],
  Bavaria: ["Germany"],
  "Ancient Greece": ["Greece"],
  "British India": ["India"],
  "Basque Country": ["Spain", "France"],
  "Malay Peninsula": ["Malaysia"],
};
// Regions, eras and "we don't know" are not countries.
const skip = new Set(["Unknown", "Disputed", "disputed", "Worldwide", "Europe", "Central Asia", "Alpine Europe", "Low Countries"]);

export function countriesOf(origin: string): string[] {
  const parts = origin
    .replace(/\([^)]*\)/g, "")
    .replace(/,\s*UK\s*$/, "")
    .split(/\s*(?:\/|,|;|&|\band\b)\s*/)
    .map((p) => p.trim().replace(/^the\s+/i, ""))
    .filter((p) => p && !skip.has(p));
  return [...new Set(parts.flatMap((p) => alias[p] ?? [p]))];
}

export const countrySlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
