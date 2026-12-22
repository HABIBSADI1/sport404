import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { buildMetadata } from "@/lib/seo";
import { authors, site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "About",
  description: `${site.name} is an independent guide to unusual, obscure and rare sports. Learn who we are, how we research, and how we fund the site.`,
  path: "/about",
});

export default function AboutPage() {
  const editors = authors.editorial;
  return (
    <PageShell
      title={`About ${site.name}`}
      path="/about"
      lead="We think the world's strangest sports deserve the same careful explanation as football or tennis."
    >
      <h2>What we do</h2>
      <p>
        {site.name} profiles sports that most people have never seen: games played on horseback across the steppe, on
        the bottom of swimming pools, on inflatable trampolines and over nets with nothing but the feet. Every profile
        starts with a short, direct answer to the question &ldquo;what is it?&rdquo;, then covers the rules, history,
        equipment and where to play.
      </p>
      <h2>How we research</h2>
      <p>{editors.bio}</p>
      <p>
        We stick to well-established facts, avoid invented statistics, and record the date each guide was last updated.
        If you spot an error, please <Link href="/contact">tell us</Link> and we will fix it.
      </p>
      <p>
        Every guide lists the sources it draws on, from event organisers and local news to encyclopaedias. Where
        sources disagree, we say so rather than pick one quietly.
      </p>
      <h2>How the guides are made</h2>
      <p>
        We use AI tools to help gather sources and shape first drafts. They do not have the last word. Before a guide
        goes live, an editor checks every claim against the sources listed on the page, cuts anything that cannot be
        backed up, and rewrites in our own words. We add what a search result rarely gives you: rules side by side,
        event dates checked against the organisers, and comparisons between related sports.
      </p>
      <h2>About the illustrations</h2>
      <p>
        The pictures on {site.name} are stylised illustrations made with AI image tools and checked by an editor. They
        show what a sport looks like, not a specific event or real people, and contain no logos or brands.
      </p>
      <h2>Who writes it</h2>
      <p>
        {site.name} was founded by <Link href={authors["habib-sadi"].url}>{authors["habib-sadi"].name}</Link>, who
        edits every guide and checks it against its sources before it goes live.
      </p>
      <h2>How the site is funded</h2>
      <p>
        {site.name} is free to read. It may be supported by advertising and, in future, by clearly labelled affiliate
        links or sponsorships. Sponsors never influence what we write about or what we say.
      </p>
    </PageShell>
  );
}
