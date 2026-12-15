import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, authors, site } from "@/lib/site";

const author = authors["habib-sadi"];
const path = author.url;

export const metadata = buildMetadata({
  title: `${author.name}, ${author.role}`,
  description: `${author.name} founded ${site.name}, a guide to unusual sports, and edits every guide on it. How the guides are researched, sourced and updated.`,
  path,
});

const personLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: absoluteUrl(path),
  mainEntity: {
    "@type": "Person",
    "@id": `${absoluteUrl(path)}#person`,
    name: author.name,
    jobTitle: author.role,
    description: author.bio,
    url: absoluteUrl(path),
    worksFor: { "@id": `${site.url}/#organization` },
  },
};

export default function AuthorPage() {
  return (
    <PageShell title={author.name} path={path} lead={`${author.role}, ${site.name}`}>
      <JsonLd data={personLd} />
      <p>{author.bio}</p>
      <h2>How the guides are made</h2>
      <p>
        Every guide starts from the questions people actually search for about a sport: what it is, how it is played,
        when and where the next event is, and how to try it. The answers come from the people who run the sport, such
        as organisers, clubs and federations, and from news reports of recent events.
      </p>
      <p>
        Facts that sources disagree on are shown with both figures. Results and dates are rechecked when a new season
        or event comes round, and the &ldquo;Updated&rdquo; date on a guide only changes when its content does.
      </p>
      <h2>Corrections</h2>
      <p>
        If you run an event, play one of these sports or spot a mistake, please <Link href="/contact">get in touch</Link>.
        Corrections from players and organisers are the most useful thing a guide can get.
      </p>
      <p>
        More about the site, its illustrations and how it is funded is on the <Link href="/about">About page</Link>.
      </p>
    </PageShell>
  );
}
