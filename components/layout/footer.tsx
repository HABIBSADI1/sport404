import Link from "next/link";
import { NewsletterForm } from "@/components/forms";
import { categories } from "@/lib/taxonomy";
import { getSportsBy } from "@/lib/content";
import { site } from "@/lib/site";
import { Container } from "./container";
import { t } from "@/lib/i18n";
import { Wordmark } from "./logo";
import { FavoritesButton } from "@/components/favorites-button";

const siteLinks = [
  { label: t("About"), href: "/about" },
  { label: t("Contact"), href: "/contact" },
  { label: t("Guides"), href: "/blog" },
  { label: t("Privacy policy"), href: "/privacy" },
  { label: t("Terms of use"), href: "/terms" },
  { label: t("Sitemap"), href: "/site-map" },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}) {
  return (
    <div>
      <h2 className="font-sans text-xs font-semibold tracking-widest text-muted-foreground uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            {l.external ? (
              <a href={l.href} rel="me noopener" target="_blank" className="hover:text-primary">
                {l.label}
              </a>
            ) : (
              <Link href={l.href} className="hover:text-primary">
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t bg-card">
      <Container className="grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <Wordmark className="text-2xl" />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{site.description}</p>
          <FavoritesButton className="mt-6" />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
          <FooterColumn
            title={t("Explore")}
            links={[
              { label: t("All sports"), href: "/sports" },
              { label: t("Sports by country"), href: "/sports-by-country" },
              ...Object.entries(categories)
                .filter(([slug]) => getSportsBy("category", slug).length > 0)
                .slice(0, 4)
                .map(([slug, c]) => ({ label: c.label, href: `/categories/${slug}` })),
            ]}
          />
          <FooterColumn title={t("Site")} links={siteLinks} />
          {site.socials.length > 0 && (
            <FooterColumn title={t("Follow")} links={site.socials.map((s) => ({ ...s, external: true }))} />
          )}
        </nav>
        <div className="lg:col-span-4">
          <h2 className="font-display text-lg font-semibold">{t("The Sport 404 Dispatch")}</h2>
          <p className="mt-2 mb-4 text-sm text-muted-foreground">
            {t("One unusual sport in your inbox every fortnight. No spam, unsubscribe anytime.")}
          </p>
          <NewsletterForm />
        </div>
      </Container>
      <div className="border-t">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. {t("All rights reserved.")}
          </p>
          <p>{t("Written by people who love strange games.")}</p>
        </Container>
      </div>
    </footer>
  );
}
