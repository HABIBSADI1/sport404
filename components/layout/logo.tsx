import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The ball that stands in for the 0 of 404: vermilion disc, seam cut out in the page colour. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("size-8", className)}>
      <circle cx="50" cy="50" r="50" className="fill-primary" />
      <path
        d="M22 9C42 30 42 70 22 91M78 9C58 30 58 70 78 91"
        fill="none"
        strokeWidth="6.5"
        strokeLinecap="round"
        className="stroke-background"
      />
    </svg>
  );
}

/** "Sport" in serif italic + heavy grotesk 4●4; falls back to plain site.name if it is renamed. */
export function Wordmark({ className }: { className?: string }) {
  const [head, tail] = site.name.split("404");
  if (tail === undefined) return <span className={cn("font-display font-bold", className)}>{site.name}</span>;
  return (
    <span className={cn("inline-flex items-baseline gap-[0.22em] whitespace-nowrap", className)}>
      <span className="font-serif font-medium italic">{head?.trim()}</span>
      <span className="inline-flex items-baseline font-display font-extrabold tracking-[-0.04em]">
        4
        <LogoMark className="mx-[0.02em] h-[0.72em] w-[0.66em] self-baseline translate-y-[0.01em]" />
        4{tail}
      </span>
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex min-w-0 items-center rounded-md" aria-label={`${site.name} home`}>
      <Wordmark className="text-xl sm:text-2xl" />
    </Link>
  );
}
