import { FacetPage, facetMetadata, facetParams } from "@/components/sport/facet-page";

export const dynamicParams = false;
export const generateStaticParams = () => facetParams("tag").map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/tags/[slug]">) {
  return facetMetadata("tag", (await params).slug);
}

export default async function TagPage({ params }: PageProps<"/tags/[slug]">) {
  return <FacetPage facetKey="tag" id={(await params).slug} />;
}
