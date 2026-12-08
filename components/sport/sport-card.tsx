import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categories, difficulties, regions } from "@/lib/taxonomy";
import type { Sport } from "@/lib/content";
import { cn } from "@/lib/utils";

export type CardSport = Pick<
  Sport,
  "slug" | "title" | "tagline" | "category" | "region" | "difficulty" | "imageAlt" | "readingMinutes" | "aliases"
> & { photo?: string };

export function SportCard({
  sport,
  headingLevel = "h3",
  priority = false,
}: {
  sport: CardSport;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <article
      style={{ "--hue": categories[sport.category].hue } as React.CSSProperties}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 focus-within:ring-2 focus-within:ring-ring hover:-translate-y-1 hover:border-[oklch(0.6_0.12_var(--hue)/0.5)] hover:shadow-xl hover:shadow-black/5"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-muted">
        {sport.photo ? (
          <Image
            src={sport.photo}
            alt={sport.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1536px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          // Drafts only (live sports must have a photo): a plain colour block, never vector art.
          <div aria-hidden className="size-full bg-[oklch(0.45_0.08_var(--hue))]" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="cat-accent flex items-center gap-1.5 text-xs font-semibold tracking-widest uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {categories[sport.category].label} · {regions[sport.region].label}
        </p>
        <Heading className="text-xl leading-snug font-semibold">
          {/* The stretched link makes the whole card clickable while keeping one tab stop. */}
          <Link href={`/sports/${sport.slug}`} className="outline-none after:absolute after:inset-0">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
              {sport.title}
            </span>
          </Link>
        </Heading>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{sport.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted-foreground">
          <Badge variant="muted">{difficulties[sport.difficulty].label}</Badge>
          <span className="flex items-center gap-1">
            {sport.readingMinutes} min read
            <ArrowUpRightIcon
              className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </div>
      </div>
    </article>
  );
}

export function SportGrid({
  sports,
  className,
  headingLevel,
  fullRows,
}: {
  sports: CardSport[];
  className?: string;
  headingLevel?: "h2" | "h3";
  /** Pass 8 cards: shows 8 on 4 columns and 6 on 2 or 3 columns, so no row is half empty. */
  fullRows?: boolean;
}) {
  return (
    <ul className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4", className)}>
      {sports.map((s, i) => (
        <li key={s.slug} className={fullRows && i >= 6 ? "hidden 2xl:block" : undefined}>
          <SportCard sport={s} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
