import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/seo/json-ld";
import { AnswerBox, SectionHeading } from "@/components/sport/sections";
import { SportGrid } from "@/components/sport/sport-card";
import { toCard } from "@/lib/to-card";
import { getAllPosts, getPost, getSport } from "@/lib/content";
import { Mdx } from "@/lib/mdx";
import { articleLd, buildMetadata } from "@/lib/seo";
import { authors } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export const dynamicParams = false;
export const generateStaticParams = () => getAllPosts().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    published: post.published,
    updated: post.updated,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const path = `/blog/${post.slug}`;
  const sports = post.sports.map(getSport).filter((s) => s !== undefined);

  return (
    <Container className="pt-8">
      <JsonLd data={articleLd(post, path, "/opengraph-image")} />
      <Breadcrumbs
        items={[
          { name: "Guides", href: "/blog" },
          { name: post.title, href: path },
        ]}
      />
      <article className="mx-auto mt-10 max-w-[68ch]">
        <header className="space-y-5">
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{post.title}</h1>
          <p className="text-sm text-muted-foreground">
            By{" "}
            <Link href={authors[post.author].url} rel="author" className="font-medium text-foreground hover:text-primary">
              {authors[post.author].name}
            </Link>{" "}
            · Published <time dateTime={post.published}>{formatDate(post.published)}</time>
            {post.updated !== post.published && (
              <>
                {" "}
                · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}{" "}
            · {post.readingMinutes} min read
          </p>
          <AnswerBox summary={post.summary} />
        </header>
        <div className="prose prose-lg mt-10">
          <Mdx source={post.body} />
        </div>
        <AdSlot slot="post-end" className="mt-12" />
      </article>

      {sports.length > 0 && (
        <section aria-labelledby="mentioned" className="mt-24">
          <SectionHeading id="mentioned" kicker="Mentioned in this guide">
            Sports to read next
          </SectionHeading>
          <SportGrid sports={sports.map(toCard)} />
        </section>
      )}
    </Container>
  );
}
