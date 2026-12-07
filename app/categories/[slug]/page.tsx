import { FacetPage, facetMetadata, facetParams } from "@/components/sport/facet-page";

export const dynamicParams = false;
export const generateStaticParams = () => facetParams("category").map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">) {
  return facetMetadata("category", (await params).slug);
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  return <FacetPage facetKey="category" id={(await params).slug} />;
}
