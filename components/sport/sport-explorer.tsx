"use client";

import { useMemo, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { categories, difficulties, regions } from "@/lib/taxonomy";
import { search, type SearchDoc } from "@/lib/search";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { SportGrid, type CardSport } from "./sport-card";

type Filters = { category: string; region: string; difficulty: string };
const empty: Filters = { category: "", region: "", difficulty: "" };

const groups = [
  { key: "category", label: t("Category"), items: categories },
  { key: "region", label: t("Region"), items: regions },
  { key: "difficulty", label: t("Difficulty"), items: difficulties },
] as const;

const initial = (title: string) => title.charAt(0).toUpperCase();

const toDoc = (s: CardSport): SearchDoc => ({
  type: "sport",
  slug: s.slug,
  href: `/sports/${s.slug}`,
  title: s.title,
  summary: s.tagline,
  aliases: s.aliases,
  tags: [categories[s.category].label, regions[s.region].label, difficulties[s.difficulty].label],
});

/** The full grid is server-rendered (crawlable); filtering only narrows it on the client. */
export function SportExplorer({ sports }: { sports: CardSport[] }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(empty);

  const results = useMemo(() => {
    const filtered = sports.filter((s) =>
      (Object.keys(filters) as (keyof Filters)[]).every((k) => !filters[k] || s[k] === filters[k]),
    );
    if (!query.trim()) return filtered;
    const order = search(filtered.map(toDoc), query).map((d) => d.slug);
    return order.map((slug) => filtered.find((s) => s.slug === slug)!);
  }, [sports, filters, query]);

  const letters = [...new Set(sports.map((s) => initial(s.title)))];
  const active = query || Object.values(filters).some(Boolean);

  return (
    <div className="space-y-8">
      <div className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
        <div className="relative">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="sport-filter" className="sr-only">
            {t("Filter sports by name or keyword")}
          </label>
          <Input
            id="sport-filter"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Filter by name, e.g. octopush, kick volleyball…")}
            className="h-12 pl-10 text-base"
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {groups.map((g) => (
            <fieldset key={g.key}>
              <legend className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                {g.label}
              </legend>
              <div className="flex flex-wrap gap-2">
                {Object.entries(g.items).map(([id, item]) => {
                  const on = filters[g.key] === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilters((f) => ({ ...f, [g.key]: on ? "" : id }))}
                      className={cn(
                        "rounded-full border px-3 py-1 text-sm transition-colors hover:border-primary hover:text-primary",
                        on && "border-primary bg-primary text-primary-foreground hover:text-primary-foreground",
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          Showing {results.length} of {sports.length} sports
        </p>
        {active && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              setFilters(empty);
            }}
          >
            <XIcon aria-hidden /> {t("Clear filters")}
          </Button>
        )}
      </div>

      {results.length && !active ? (
        // Unfiltered: A–Z groups with a jump bar (sports arrive sorted by title).
        <>
          <nav
            aria-label={t("Jump to letter")}
            className="sticky top-(--header-h) z-20 -mx-4 border-y bg-background/90 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-full sm:border"
          >
            <ol className="flex gap-1 overflow-x-auto text-sm font-medium">
              {letters.map((l) => (
                <li key={l}>
                  <a
                    href={`#letter-${l}`}
                    className="grid size-8 place-items-center rounded-full hover:bg-muted hover:text-primary"
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          {letters.map((l) => (
            <section key={l} aria-labelledby={`letter-${l}`} className="space-y-5">
              <h2 id={`letter-${l}`} className="border-b pb-2 text-3xl font-semibold">
                {l}
              </h2>
              <SportGrid sports={results.filter((s) => initial(s.title) === l)} />
            </section>
          ))}
        </>
      ) : results.length ? (
        <SportGrid sports={results} headingLevel="h2" />
      ) : (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          {t("No sports match those filters yet. Try removing one.")}
        </p>
      )}
    </div>
  );
}
