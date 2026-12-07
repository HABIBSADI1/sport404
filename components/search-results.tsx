"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { search, type SearchDoc } from "@/lib/search";

/** Reads ?q= so results are linkable; must render inside <Suspense> because of useSearchParams. */
export function SearchResults({ docs }: { docs: SearchDoc[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const results = query.trim() ? search(docs, query) : [];

  const update = (q: string) => {
    setQuery(q);
    router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
  };

  return (
    <div className="space-y-8">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="site-search" className="sr-only">
          Search sports and guides
        </label>
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id="site-search"
          type="search"
          autoFocus
          value={query}
          onChange={(e) => update(e.target.value)}
          placeholder="Try “hockey”, “Asia” or “trampoline”"
          className="h-14 rounded-2xl pl-12 text-lg"
        />
      </form>

      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {query.trim()
          ? `${results.length} result${results.length === 1 ? "" : "s"} for “${query.trim()}”`
          : "Start typing to search."}
      </p>

      <ul className="space-y-3">
        {results.map((d) => (
          <li key={d.href}>
            <Link
              href={d.href}
              className="group block rounded-2xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <span className="flex items-center gap-2">
                <Badge variant={d.type === "sport" ? "default" : "muted"}>
                  {d.type === "sport" ? "Sport" : "Guide"}
                </Badge>
                <span className="font-display text-lg font-semibold group-hover:text-primary">{d.title}</span>
              </span>
              <span className="mt-2 line-clamp-2 block text-sm text-muted-foreground">{d.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
