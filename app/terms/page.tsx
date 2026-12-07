import { PageShell } from "@/components/layout/page-shell";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Terms of Use",
  description: `The terms that apply when you read, share or link to content on ${site.name}.`,
  path: "/terms",
});

// Template copy: have it reviewed for your jurisdiction before launch.
export default function TermsPage() {
  return (
    <PageShell title="Terms of Use" path="/terms" updated="November 20, 2026">
      <p>By using {site.name} you agree to these terms.</p>
      <h2>Content</h2>
      <p>
        All articles, illustrations and design on this site are owned by {site.name} unless stated otherwise. You may
        quote short excerpts with a link back to the original page. Please don&apos;t republish whole articles without
        permission.
      </p>
      <h2>Information only</h2>
      <p>
        Our guides are for general information. Many sports described here carry a risk of injury. Always train with a
        qualified club or coach and use appropriate safety equipment.
      </p>
      <h2>Links and advertising</h2>
      <p>
        We may link to third-party websites and display third-party advertising. We are not responsible for the content
        or practices of those sites.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. Continued use of the site means you accept the current terms.</p>
      <h2>Contact</h2>
      <p>
        Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </PageShell>
  );
}
