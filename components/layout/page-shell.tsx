import { Breadcrumbs } from "./breadcrumbs";
import { Container } from "./container";

/** Shared frame for simple editorial pages (About, Contact, legal, sitemap). */
export function PageShell({
  title,
  path,
  lead,
  updated,
  children,
}: {
  title: string;
  path: string;
  lead?: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: title, href: path }]} />
      <article className="mx-auto mt-10 max-w-[68ch]">
        <header className="mb-10 space-y-4">
          <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
          {lead && <p className="text-lg leading-relaxed text-muted-foreground">{lead}</p>}
          {updated && <p className="text-sm text-muted-foreground">Last updated: {updated}</p>}
        </header>
        <div className="prose prose-lg">{children}</div>
      </article>
    </Container>
  );
}
