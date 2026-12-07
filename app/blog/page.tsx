import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { getAllPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata = buildMetadata({
  title: "Guides to Unusual Sports",
  description:
    "Practical guides and essays on obscure sports: why some games stay rare, how to find a club, and how to try a new sport.",
  path: "/blog",
});

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <Container className="pt-8">
      <Breadcrumbs items={[{ name: "Guides", href: "/blog" }]} />
      <header className="mt-8 mb-12 max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Guides</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Essays and practical advice for curious players and spectators.
        </p>
      </header>
      <ul className="divide-y border-y">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="group relative grid gap-3 py-8 md:grid-cols-12 md:gap-8">
              <p className="text-sm text-muted-foreground md:col-span-3">
                <time dateTime={p.published}>{formatDate(p.published)}</time>
                <span className="block">{p.readingMinutes} min read</span>
              </p>
              <div className="md:col-span-9">
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  <Link href={`/blog/${p.slug}`} className="group-hover:text-primary after:absolute after:inset-0">
                    {p.title}
                  </Link>
                </h2>
                <p className="mt-3 max-w-[68ch] leading-relaxed text-muted-foreground">{p.summary}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Container>
  );
}
