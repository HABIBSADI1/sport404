"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type Spot = { slug: string; title: string; tagline: string; src: string; alt: string };

// Rotates through live sports; pauses on hover/focus and never moves for reduced-motion users.
export function HeroSpotlight({ spots, cta, interval = 6000 }: { spots: Spot[]; cta: string; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || spots.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % spots.length), interval);
    return () => clearInterval(id);
  }, [paused, spots.length, interval]);

  const s = spots[i];
  if (!s) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Link
        href={`/sports/${s.slug}`}
        className="group block overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-black/20"
      >
        <div className="relative aspect-[3/2]">
          {/* Only the current and next image are mounted, so the hero never downloads the whole set. */}
          {spots.map(
            (x, n) =>
              (n === i || n === (i + 1) % spots.length) && (
                <Image
                  key={x.slug}
                  src={x.src}
                  alt={n === i ? x.alt : ""}
                  aria-hidden={n !== i}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  priority={n === 0}
                  className={`object-cover transition-opacity duration-700 ${n === i ? "opacity-100" : "opacity-0"}`}
                />
              ),
          )}
        </div>
        <div className="flex items-end justify-between gap-4 border-t p-5" aria-live="polite">
          <div>
            <p className="font-display text-2xl font-semibold">{s.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.tagline}</p>
          </div>
          <span className="shrink-0 text-sm font-medium text-primary group-hover:underline">{cta} →</span>
        </div>
      </Link>
      {/* Prev/next plus a counter: one dot per sport (200+) overflowed the hero on mobile. */}
      {spots.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <button
            type="button"
            aria-label="Previous sport"
            onClick={() => setI((n) => (n - 1 + spots.length) % spots.length)}
            className="grid size-9 place-items-center rounded-full border hover:bg-muted rtl:rotate-180"
          >
            ←
          </button>
          <span className="tabular-nums">
            {i + 1} / {spots.length}
          </span>
          <button
            type="button"
            aria-label="Next sport"
            onClick={() => setI((n) => (n + 1) % spots.length)}
            className="grid size-9 place-items-center rounded-full border hover:bg-muted rtl:rotate-180"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
