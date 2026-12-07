import Link from "next/link";

/** Pure-CSS marquee of every sport (no JS). Paused on hover/focus and for reduced-motion users. */
export function SportTicker({ sports }: { sports: { slug: string; title: string }[] }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-8 pr-8">
      {sports.map((s) => (
        <li key={s.slug} className="flex items-center gap-8 whitespace-nowrap">
          <Link
            href={`/sports/${s.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="font-display text-lg text-muted-foreground transition-colors hover:text-primary"
          >
            {s.title}
          </Link>
          <span aria-hidden className="size-1.5 rounded-full bg-primary/60" />
        </li>
      ))}
    </ul>
  );
  return (
    <nav
      aria-label="All sports"
      className="group relative overflow-hidden border-b [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] py-4"
    >
      <div className="flex w-max animate-[ticker_240s_linear_infinite] group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </nav>
  );
}
