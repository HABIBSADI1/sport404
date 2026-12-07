import { ContactForm } from "@/components/forms";
import { PageShell } from "@/components/layout/page-shell";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Contact",
  description: `Get in touch with ${site.name}: suggest a sport, report a correction, or ask about partnerships.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageShell
      title="Contact us"
      path="/contact"
      lead="Suggest a sport we should cover, flag a correction, or ask about partnerships. We read everything."
    >
      <p>
        Prefer email? Write to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <div className="not-prose mt-10">
        <ContactForm />
      </div>
    </PageShell>
  );
}
