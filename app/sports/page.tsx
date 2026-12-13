import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { toCard } from "@/lib/to-card";
import { SportExplorer } from "@/components/sport/sport-explorer";
import { getAllSports } from "@/lib/content";
import { buildMetadata, itemListLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: `List of Unusual & Weird Sports A to Z (${getAllSports().length})`,
  description:
    "A complete A to Z list of weird, unusual and rare sports from around the world, each explained: rules, history and where to play. Filter by type and region.",
  path: "/sports",
  keywords: ["unusual sports", "obscure sports", "weird sports", "rare sports", "list of sports"],
});

export default function SportsPage() {
  const sports = [...getAllSports()].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: "Sports", href: "/sports" }]} />
      <header className="mt-8 mb-10 max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">List of unusual and weird sports, A to Z</h1>
        <p className="mt-5 max-w-[68ch] sm:text-justify text-lg leading-relaxed hyphens-auto text-muted-foreground">
          All {sports.length} sports in the atlas, from Southeast Asian kick volleyball to hockey on the bottom of a pool. Each guide
          opens with a short answer, then covers the rules, history, equipment and where to play.
        </p>
      </header>
      <SportExplorer sports={sports.map(toCard)} />
      <JsonLd data={itemListLd(sports.map((s) => ({ name: s.title, href: `/sports/${s.slug}` })))} />
    </Container>
  );
}
