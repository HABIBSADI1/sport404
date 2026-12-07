import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SportGrid } from "@/components/sport/sport-card";
import { toCard } from "@/lib/to-card";
import { Button } from "@/components/ui/button";
import { getAllSports } from "@/lib/content";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  const picks = getAllSports()
    .filter((s) => s.featured)
    .slice(0, 3);
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-display text-8xl font-semibold text-primary">404</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">404: this one's off the map.</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          The page may have moved, or the sport may not be in the atlas yet. Try one of these instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/sports">Browse all sports</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/search">Search</Link>
          </Button>
        </div>
      </div>
      <SportGrid sports={picks.map(toCard)} className="mt-16 2xl:grid-cols-3" />
    </Container>
  );
}
