"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/content";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Table of contents that highlights the section currently being read (scroll-spy). */
export function Toc({ headings, className }: { headings: Heading[]; className?: string }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    // Active = the last heading that has scrolled past the sticky header.
    const onScroll = () => {
      let id: string | null = null;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top < 120) id = h.id;
      }
      setActive(id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  // Sub-sections show only under the section being read, so the list stays short.
  const activeIdx = headings.findIndex((h) => h.id === active);
  let parent = -1;
  for (let i = activeIdx; i >= 0; i--) if (headings[i]!.depth === 2) { parent = i; break; }
  const shown = headings.filter((h, i) => {
    if (h.depth === 2) return true;
    let p = i; while (p >= 0 && headings[p]!.depth !== 2) p--;
    return p === parent;
  });

  return (
    // Rendered twice (mobile + sidebar), so no ids here: duplicate ids break aria references.
    <nav aria-label={t("On this page")} className={cn("text-sm", className)}>
      <p aria-hidden className="mb-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        {t("On this page")}
      </p>
      <ol className="space-y-0.5 border-s">
        {shown.map((h) => {
          const on = active === h.id;
          return (
            <li key={h.id} className={h.depth === 3 ? "ps-6 text-[0.8rem]" : "ps-3"}>
              <a
                href={`#${h.id}`}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "-ms-[calc(0.75rem+1px)] block border-s-2 border-transparent py-1 ps-[calc(0.75rem-1px)] text-muted-foreground transition-colors hover:text-foreground",
                  on && "cat-accent border-current font-medium",
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
