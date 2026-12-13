import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/sport/sections";
import { getAllSports, type Sport } from "@/lib/content";
import { countriesOf, countrySlug } from "@/lib/countries";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Unusual Sports by Country: Weird Games Around the World",
  description:
    "Unusual and weird sports listed by the country they come from, from England's cheese rolling to Japan's bo-taoshi. Each one links to a full guide.",
  path: "/sports-by-country",
  keywords: ["unusual sports by country", "weird sports around the world", "traditional sports by country"],
});

export default function SportsByCountryPage() {
  const byCountry = new Map<string, Sport[]>();
  for (const s of getAllSports())
    for (const c of countriesOf(s.origin.country)) byCountry.set(c, [...(byCountry.get(c) ?? []), s]);
  const countries = [...byCountry.entries()]
    .map(([c, list]) => [c, list.sort((a, b) => a.title.localeCompare(b.title))] as const)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: "Sports by country", href: "/sports-by-country" }]} />
      <header className="mt-8 mb-10 max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Unusual sports by country</h1>
        <p className="mt-5 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">
          Where each sport comes from: {countries.length} countries, from the folk games of England to the festival
          contests of Japan. A sport invented in one country and played in another is listed under both.
        </p>
      </header>

      <nav aria-label="Countries" className="mb-14 flex flex-wrap gap-2">
        {countries.map(([c, list]) => (
          <a
            key={c}
            href={`#${countrySlug(c)}`}
            className="rounded-full border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
          >
            {c} <span className="text-muted-foreground">{list.length}</span>
          </a>
        ))}
      </nav>

      <div className="space-y-14">
        {countries.map(([c, list]) => (
          <section key={c} aria-labelledby={countrySlug(c)}>
            <SectionHeading id={countrySlug(c)}>
              Unusual sports from {c}
            </SectionHeading>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {list.map((s) => (
                <li key={s.slug}>
                  <Link href={`/sports/${s.slug}`} className="font-medium text-primary hover:underline">
                    {s.title}
                  </Link>
                  <span className="text-muted-foreground">: {s.tagline}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
