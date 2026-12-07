import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { t } from "@/lib/i18n";
import { breadcrumbLd } from "@/lib/seo";

export type Crumb = { name: string; href: string };

/** Visible breadcrumb trail plus matching BreadcrumbList schema. "Home" is prepended automatically. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail = [{ name: t("Home"), href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {trail.map((c, i) =>
            i === trail.length - 1 ? (
              <li key={c.href}>
                <span aria-current="page" className="text-foreground">
                  {c.name}
                </span>
              </li>
            ) : (
              <li key={c.href} className="flex items-center gap-1">
                <Link href={c.href} className="rounded-sm underline-offset-4 hover:text-foreground hover:underline">
                  {c.name}
                </Link>
                <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden />
              </li>
            ),
          )}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(trail)} />
    </>
  );
}
